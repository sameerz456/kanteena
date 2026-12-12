import api from './api.js';
export const kdsService={queue:()=>api.get('/kds/queue'),route:()=>api.get('/kds/route'),adminUsers:()=>api.get('/admin/users')};
