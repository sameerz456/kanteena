export function validate(schema){
  return (req,res,next)=>{
    const result=schema.safeParse(req.body);
    if(!result.success){
      return res.status(400).json({error:result.error.issues.map(i=>`${i.path.join('.')}: ${i.message}`).join('; '),code:'VALIDATION_ERROR'});
    }
    req.body=result.data; next();
  };
}
