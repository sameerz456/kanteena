import api from './api.js';
export const authService={login:(identifier,password)=>api.post('/auth/login',{identifier,password}),me:()=>api.get('/auth/me'),logout:()=>api.post('/auth/logout'),doctors:()=>api.get('/auth/doctors'),signup:(data)=>api.post('/auth/signup',data)};
