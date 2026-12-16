import axios from 'axios';
const apiBaseUrl=import.meta.env.VITE_API_URL||'http://localhost:5000/api';
const api=axios.create({baseURL:apiBaseUrl,withCredentials:true});
// Server-served assets (e.g. menu photos at /api/menu/:id/photo) live on the API
// origin, so derive it from VITE_API_URL instead of hardcoding localhost —
// otherwise photos break as soon as the app is deployed anywhere else.
export const assetUrl=(path)=>{
  if(!path) return path;
  if(/^(https?:|data:|blob:)/i.test(path)) return path;
  const origin=apiBaseUrl.replace(/\/api\/?$/,'');
  return `${origin}${path.startsWith('/')?path:`/${path}`}`;
};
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
