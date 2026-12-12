import { createContext,useCallback,useEffect,useState } from 'react';
import { authService } from '../services/authService.js';
export const AuthContext=createContext(null);
export function AuthProvider({children}){
  const [user,setUser]=useState(null);
  const [loading,setLoading]=useState(true);
  const refreshMe=useCallback(async()=>{
    if(!localStorage.getItem('accessToken')){setLoading(false);return null;}
    try{ const {data}=await authService.me(); setUser(data.user); return data.user; }
    catch{ localStorage.removeItem('accessToken'); setUser(null); return null; }
    finally{ setLoading(false); }
  },[]);
  useEffect(()=>{refreshMe();},[refreshMe]);
  const login=async(identifier,password)=>{
    const {data}=await authService.login(identifier,password);
    localStorage.setItem('accessToken',data.accessToken); setUser(data.user); return data.user;
  };
  const logout=async()=>{
    try{ await authService.logout(); }catch{}
    localStorage.removeItem('accessToken'); setUser(null);
  };
  return <AuthContext.Provider value={{user,setUser,loading,login,logout,refreshMe}}>{children}</AuthContext.Provider>;
}
