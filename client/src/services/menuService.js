import api from './api.js';
export const menuService={list:()=>api.get('/menu'),recommendations:()=>api.get('/menu/recommendations'),create:(d)=>api.post('/menu',d),update:(id,d)=>api.patch(`/menu/${id}`,d),remove:(id)=>api.delete(`/menu/${id}`)};
