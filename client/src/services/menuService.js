import api from './api.js';
export const menuService={list:()=>api.get('/menu'),recommendations:()=>api.get('/menu/recommendations'),optimalCombo:()=>api.get('/menu/optimal-combo'),pairings:(id)=>api.get(`/menu/pairings/${id}`),create:(d)=>api.post('/menu',d),update:(id,d)=>api.patch(`/menu/${id}`,d),remove:(id)=>api.delete(`/menu/${id}`)};
