import api from './api.js';
export const walletService={topup:(d)=>api.post('/wallet/topup',d),checkout:(d)=>api.post('/wallet/checkout',d),transactions:()=>api.get('/wallet/transactions'),statement:()=>api.get('/wallet/statement'),audit:(userId)=>api.get(`/wallet/audit/${userId}`)};
