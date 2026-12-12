import axios from 'axios';
const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:5000/api',withCredentials:true});
api.interceptors.request.use((config)=>{
  const token=localStorage.getItem('accessToken');
  if(token) config.headers.Authorization=`Bearer ${token}`;
  return config;
});
let refreshing=null;
api.interceptors.response.use((r)=>r,async(error)=>{
  const original=error.config;
  if(error.response?.status===401 && !original._retry && !original.url.includes('/auth/')){
    original._retry=true;
    try{
      refreshing=refreshing||api.post('/auth/refresh');
      const {data}=await refreshing; refreshing=null;
      localStorage.setItem('accessToken',data.accessToken);
      original.headers.Authorization=`Bearer ${data.accessToken}`;
      return api(original);
    }catch{ refreshing=null; localStorage.removeItem('accessToken'); }
  }
  return Promise.reject(error);
});
export const errMsg=(e)=>e?.response?.data?.error||e?.message||'Something went wrong';
export default api;
