import api from './api.js';
export const kdsService={queue:()=>api.get('/kds/queue'),adminUsers:()=>api.get('/admin/users')};
