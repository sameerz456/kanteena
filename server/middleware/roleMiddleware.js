export function requireRole(...roles){
  return (req,res,next)=>{
    if(!req.user) return res.status(401).json({error:'Authentication required',code:'UNAUTHORIZED'});
    if(req.user.role==='doctor' && (req.auth?.dbScope==='customer' || req.originalUrl.startsWith('/api/customer')))
      return res.status(403).json({error:'Doctors do not have access to the customer database',code:'FORBIDDEN'});
    if((req.user.role==='customer'||req.user.role==='visitor') && req.originalUrl.startsWith('/api/doctor'))
      return res.status(403).json({error:'Customers do not have access to clinical routes',code:'FORBIDDEN'});
    if(!roles.includes(req.user.role)) return res.status(403).json({error:'Forbidden for this role',code:'FORBIDDEN'});
    next();
  };
}
