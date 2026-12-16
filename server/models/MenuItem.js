import mongoose, { trusted } from 'mongoose';
const menuItemSchema=new mongoose.Schema({
  name:{type:String,required:true,trim:true},
  description:{type:String,default:''},
  category:{type:String,enum:['Breakfast','Main Course','Therapeutic / Diet','Beverages','Snacks','Nepali Thali','Nepali Snacks','Nepali Main','Dessert','Drinks'],required:true},
  price:{type:Number,min:0,required:true},
  prepTimeMins:{type:Number,min:1,required:true},
  stockCount:{type:Number,min:0,default:0},
  texture:{type:String,enum:['liquid','soft','regular'],required:true},
  nutritionVector:{
    calories:{type:Number,min:0,default:0},protein:{type:Number,min:0,default:0},
    sugar:{type:Number,min:0,default:0},sodium:{type:Number,min:0,default:0}
  },
  tags:{type:[String],default:[]},
  allergens:{type:[String],default:[]},
  isAvailable:{type:Boolean,default:true},
  imageUrl:{type:String,default:null}
},{timestamps:true,strict:'throw'});
menuItemSchema.statics.atomicDeductStock=function(id,qty,session=null){
  const q=this.findOneAndUpdate({_id:id,isAvailable:true,stockCount:trusted({$gte:qty})},{$inc:{stockCount:-qty}},{new:true}).setOptions({sanitizeFilter:false});
  if(session) q.session(session); return q;
};
menuItemSchema.statics.atomicRestoreStock=function(id,qty,session=null){
  const q=this.findOneAndUpdate({_id:id},{$inc:{stockCount:qty}},{new:true}).setOptions({sanitizeFilter:false});
  if(session) q.session(session); return q;
};
export const MenuItem=mongoose.models.MenuItem||mongoose.model('MenuItem',menuItemSchema);
export default MenuItem;
