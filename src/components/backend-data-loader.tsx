'use client';
import {useEffect} from 'react';
let ready=false;
let running:Promise<void>|null=null;
async function load(){
 for(let step=0;step<100;step++){
  const response=await fetch('/api/data/load',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Janun-Request':'1'},body:'{}'});
  if(!response.ok)throw new Error('Dataset setup will resume on the next connection.');
  const result=await response.json() as {done:boolean};
  if(result.done){ready=true;return;}
 }
 throw new Error('Dataset setup will resume on the next visit.');
}
function start(){if(ready||running)return;running=load().catch(()=>{}).finally(()=>{running=null;});}
export function BackendDataLoader(){useEffect(()=>{start();const resume=()=>start();window.addEventListener('online',resume);return()=>window.removeEventListener('online',resume);},[]);return null;}
