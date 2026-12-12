import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { corsOptions } from '../config/cors.js';
let io=null;
export function initSocket(httpServer){
  io=new Server(httpServer,{cors:corsOptions});
  io.use((socket,next)=>{
    try{
      const token=socket.handshake.auth?.token;
      if(!token) return next(new Error('Authentication required'));
      socket.user=jwt.verify(token,env.jwtAccessSecret);
      next();
    }catch{ next(new Error('Invalid token')); }
  });
  io.on('connection',(socket)=>{
    socket.join(`room:user:${socket.user.sub}`);
    socket.join(`room:role:${socket.user.role}`);
    if(socket.user.role==='kitchen' || socket.user.role==='admin') socket.join('room:kitchen');
  });
  return io;
}
export function getIO(){ return io; }
export function emitTo(room,event,payload){ if(io) io.to(room).emit(event,payload); }
