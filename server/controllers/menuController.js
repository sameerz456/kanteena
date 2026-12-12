import * as menuService from '../services/menuService.js';
import { httpError } from '../constants/errorCodes.js';
const wrap=(fn)=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const publicMenu=wrap(async(req,res)=>res.json({items:await menuService.listPublic()}));
export const listMenu=wrap(async(req,res)=>res.json({items:await menuService.listForRole(req.user)}));
export const recommendations=wrap(async(req,res)=>res.json({recommended:await menuService.recommendations(req.user)}));
export const optimalCombo=wrap(async(req,res)=>res.json(await menuService.optimalCombo(req.user)));
export const pairings=wrap(async(req,res)=>res.json(await menuService.pairings(req.user,req.params.menuItemId)));
export const createMenu=wrap(async(req,res)=>{ const {photoDataUrl,...data}=req.body; let item=await menuService.createMenuItem(data);
  if(req.validatedImage) item=await menuService.saveMenuPhoto(item._id,req.validatedImage);
  res.status(201).json({item}); });
export const updateMenu=wrap(async(req,res)=>{
  const {photoDataUrl,...data}=req.body;
  let item=await menuService.updateMenuItem(req.params.id,data);
  if(item && req.validatedImage) item=await menuService.saveMenuPhoto(item._id,req.validatedImage);
  if(!item) throw httpError(404,'NOT_FOUND','Menu item not found');
  res.json({item});
});
export const deleteMenu=wrap(async(req,res)=>{
  const item=await menuService.deleteMenuItem(req.params.id);
  if(!item) throw httpError(404,'NOT_FOUND','Menu item not found');
  res.json({success:true,item});
});
