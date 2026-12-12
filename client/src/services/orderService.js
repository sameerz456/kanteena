import api from './api.js';
export const orderService={create:(d)=>api.post('/orders',d),list:()=>api.get('/orders'),get:(id)=>api.get(`/orders/${id}`),updateStatus:(id,nextStatus)=>api.patch(`/orders/${id}/status`,{nextStatus})};
