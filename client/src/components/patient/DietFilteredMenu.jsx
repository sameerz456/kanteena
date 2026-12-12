import MenuItemCard from './MenuItemCard.jsx';
export default function DietFilteredMenu({items,recommended,onAdd}){
  const rankMap=new Map(recommended.map((r,i)=>[String(r.item._id),{rank:i+1,score:r.score}]));
  const sorted=[...items].sort((a,b)=>{
    const ra=rankMap.get(String(a._id))?.rank||99, rb=rankMap.get(String(b._id))?.rank||99;
    if(a.locked!==b.locked) return a.locked?1:-1;
    return ra-rb;
  });
  return <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{sorted.map(item=>
    <MenuItemCard key={item._id} item={item} {...(rankMap.get(String(item._id))||{})} onAdd={onAdd}/>)}
  </div>;
}
