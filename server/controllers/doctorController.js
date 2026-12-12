import * as doctorService from '../services/doctorService.js';
const wrap=(fn)=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const patients=wrap(async(req,res)=>res.json({patients:await doctorService.listPatients(req.user)}));
export const createPatient=wrap(async(req,res)=>res.status(201).json({patient:await doctorService.createPatient(req.user,req.body)}));
export const assignDiet=wrap(async(req,res)=>res.json({patient:await doctorService.assignDiet(req.user,req.params.patientId,req.body)}));
export const approvals=wrap(async(req,res)=>res.json({approvals:await doctorService.listApprovals(req.user)}));
export const decide=wrap(async(req,res)=>res.json({order:await doctorService.decideApproval(req.user,req.params.orderId,req.body.decision,req.body.reason)}));
export const intake=wrap(async(req,res)=>res.json(await doctorService.intake(req.user,req.params.patientId)));
export const deletePatient=wrap(async(req,res)=>res.json(await doctorService.deletePatient(req.user,req.params.id)));
