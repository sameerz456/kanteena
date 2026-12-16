import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
// Scroll reveals + press feedback, site-wide via classes.
export function useGsapMotion(dep){
  useEffect(()=>{
    const ctx=gsap.context(()=>{
      gsap.utils.toArray('.card:not([data-no-gsap]),.bento>*').forEach((el,i)=>{
        gsap.fromTo(el,{y:36,opacity:0,rotate:i%2?0.6:-0.6},
          {y:0,opacity:1,rotate:0,duration:.65,ease:'back.out(1.6)',
           scrollTrigger:{trigger:el,start:'top 92%',once:true}});
      });
      gsap.utils.toArray('button,a.btn-primary,a.btn-ghost').forEach(el=>{
        el.addEventListener('pointerdown',()=>gsap.to(el,{scale:.94,duration:.08}));
        el.addEventListener('pointerup',()=>gsap.to(el,{scale:1,duration:.25,ease:'elastic.out(1,0.5)'}));
        el.addEventListener('pointerleave',()=>gsap.to(el,{scale:1,duration:.2}));
      });
      gsap.utils.toArray('.float-shape').forEach((el,i)=>{
        gsap.to(el,{y:i%2?18:-18,rotation:i%2?14:-14,duration:3+i,yoyo:true,repeat:-1,ease:'sine.inOut'});
      });
    });
    return ()=>ctx.revert();
  },[dep]);
}
export { gsap };
