const NEXT={Queued:'Preparing',Preparing:'DietVerified'};
export default function StatusAdvanceButton({order,onAdvance}){
  let next=NEXT[order.status];
  if(order.status==='DietVerified') next=order.orderType==='delivery'?'OutForDelivery':'Ready';
  if(order.status==='Ready'||order.status==='OutForDelivery') next='Completed';
  if(!next) return null;
  const label={Preparing:'Start Preparing',DietVerified:'Verify Diet ✓',Ready:'Mark Ready',OutForDelivery:'Out for Delivery',Completed:'Complete'}[next]||next;
  return <button className="btn-primary w-full" onClick={()=>onAdvance(order,next)}>{label}</button>;
}
