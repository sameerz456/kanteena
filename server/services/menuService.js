import MenuItem from '../models/MenuItem.js';
import Order from '../models/Order.js';
import { optimizeDietMealTray } from '../algorithms/knapsackMealOptimizer.js';
import { getDietSafePairedRecommendations } from '../algorithms/aprioriRecommender.js';
import { passesHardFilter, rankMeals } from '../algorithms/dietRecommender.js';
import { assertDishAllowed } from './dietGuard.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
export async function listForRole(user){
  const items=await MenuItem.find({}).sort({category:1,name:1}).lean();
  return items.map(item=>{
    if(user.role==='patient' && user.dietProfile){
      try{ assertDishAllowed(user,item); return {...item,locked:false,lockReason:null}; }
      catch(e){ return {...item,locked:true,lockReason:e.reason||e.message}; }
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

export async function saveMenuPhoto(id, validatedImage) {
  const item = await MenuItem.findById(id);
  if (!item) return null;
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads', 'menu');
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${item._id}.${validatedImage.ext}`;
  fs.writeFileSync(path.join(dir, filename), validatedImage.buffer);
  item.imageUrl = `/uploads/menu/${filename}`;
  await item.save();
  return item;
}

export async function listPublic(){ return MenuItem.find({isAvailable:true}).sort({category:1,name:1}).lean(); }
