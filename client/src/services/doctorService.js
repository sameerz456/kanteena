import api from './api.js';
export const doctorService={patients:()=>api.get('/doctor/patients'),createPatient:(d)=>api.post('/doctor/patients',d),assignDiet:(id,d)=>api.post(`/doctor/diet/${id}`,d),approvals:()=>api.get('/doctor/approvals'),decide:(id,decision,reason)=>api.patch(`/doctor/approvals/${id}`,{decision,reason}),intake:(id)=>api.get(`/doctor/intake/${id}`)};
