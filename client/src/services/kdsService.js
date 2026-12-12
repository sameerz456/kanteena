import api from './api.js';
export const kdsService={queue:()=>api.get('/kds/queue'),route:(blocked)=>api.get(`/kds/route${blocked?'?blocked=ELEVATOR_A':''}`),adminUsers:()=>api.get('/admin/users')};
