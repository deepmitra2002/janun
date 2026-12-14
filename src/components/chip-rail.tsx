'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
export function ChipRail({children,bn,selected}:{children:ReactNode;bn:boolean;selected?:string}){
 const box=useRef<HTMLDivElement>(null);
 const [edges,setEdges]=useState({left:false,right:false});
 useEffect(()=>{
  const rail=box.current?.firstElementChild as HTMLElement;
  if(!rail||typeof ResizeObserver==='undefined')return;
  function measure(){
   const left=rail.scrollLeft>2,right=rail.scrollWidth-rail.clientWidth-rail.scrollLeft>2;
   setEdges(prev=>prev.left===left&&prev.right===right?prev:{left,right});
  }
  function reveal(){
   if(!window.matchMedia('(max-width:640px)').matches)return;
   const chip=rail.querySelector('[aria-pressed=true]');
   if(chip){
    const b=chip.getBoundingClientRect(),r=rail.getBoundingClientRect();
    if(b.left<r.left+38||b.right>r.right-38)rail.scrollLeft+=b.left-r.left+(b.width-r.width)/2;
   }
   measure();
  }
  const observer=new ResizeObserver(reveal);
  observer.observe(rail);
  for(const child of rail.children)observer.observe(child);
  rail.addEventListener('scroll',measure,{passive:true});
  reveal();
  return ()=>{observer.disconnect();rail.removeEventListener('scroll',measure)};
 },[selected]);
 function move(direction:number){
  const rail=box.current?.firstElementChild;
  if(rail)rail.scrollBy({left:direction*Math.max(100,rail.clientWidth-100),behavior:window.matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 }
 return <div ref={box} className="chip-rail">{children}
 {edges.left&&<button type="button" className="shift back" onClick={()=>move(-1)} aria-label={bn?'আগের বিকল্পগুলো দেখুন':'Show previous options'}>‹</button>}
 {edges.right&&<button type="button" className="shift next" onClick={()=>move(1)} aria-label={bn?'পরের বিকল্পগুলো দেখুন':'Show next options'}>›</button>}
 </div>
}
