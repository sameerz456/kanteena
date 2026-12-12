import { createContext,useEffect,useRef,useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../hooks/useAuth.js';
export const SocketContext=createContext(null);
export function SocketProvider({children}){
  const {user}=useAuth();
  const [socket,setSocket]=useState(null);
  const ref=useRef(null);
  useEffect(()=>{
    if(!user){ ref.current?.disconnect(); ref.current=null; setSocket(null); return; }
    const token=localStorage.getItem('accessToken');
    const s=io(import.meta.env.VITE_SOCKET_URL||'http://localhost:5000',{auth:{token},transports:['websocket','polling']});
    ref.current=s; setSocket(s);
    return ()=>{s.disconnect();};
  },[user?._id]);
  return <SocketContext.Provider value={{socket}}>{children}</SocketContext.Provider>;
}
