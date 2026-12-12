import MenuItem from '../models/MenuItem.js';
import Order from '../models/Order.js';
import { optimizeDietMealTray } from '../algorithms/knapsackMealOptimizer.js';
import { getDietSafePairedRecommendations } from '../algorithms/aprioriRecommender.js';
import { passesHardFilter, rankMeals } from '../algorithms/dietRecommender.js';
export async function listForRole(user){
  const items=await MenuItem.find({}).sort({category:1,name:1}).lean();
  return items.map(item=>{
    if(user.role==='patient' && user.dietProfile){
      const r=passesHardFilter(user.dietProfile,item);
      return {...item,locked:!r.pass,lockReason:r.pass?null:r.reason};
    }
    return {...item,locked:false,lockReason:null};
  });
}
export async function recommendations(user){
  const items=await MenuItem.find({isAvailable:true}).lean();
  if(!user.dietProfile) return items.slice(0,5).map(item=>({item,score:0,reason:'No diet profile assigned'}));
  const {safe}=rankMeals(user.dietProfile,items);
  return safe.slice(0,5).map(({item,score})=>({item,score:Number(score.toFixed(4)),reason:`Nutrition match ${(score*100).toFixed(0)}% for ${user.dietProfile.dietType}`}));
}
export const createMenuItem=(data)=>MenuItem.create(data);
export async function updateMenuItem(id,data){
  const item=await MenuItem.findById(id);
  if(!item) return null;
  Object.assign(item,data); await item.save(); return item;
}
export async function deleteMenuItem(id){
  const item=await MenuItem.findById(id);
  if(!item) return null;
  item.isAvailable=false; await item.save(); return item;
}

export async function optimalCombo(user){
  const items=await MenuItem.find({isAvailable:true}).lean();
  return optimizeDietMealTray(items,user.dietProfile||{},{maxBudget:user.walletBalance,maxDishes:3});
}
export async function pairings(user,menuItemId){
  const [items,orders]=await Promise.all([MenuItem.find({isAvailable:true}).lean(),Order.find({}).select('status items').lean()]);
  const pairings=getDietSafePairedRecommendations({cartMenuItemIds:[menuItemId],historicalOrders:orders,menuItems:items,dietProfile:user.dietProfile||{},minSupport:0.1,minConfidence:0.3});
  return {pairings};
}
