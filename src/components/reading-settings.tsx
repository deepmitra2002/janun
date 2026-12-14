import {useState,useEffect} from 'react';
export function ReadingSettings({bn}:{bn:boolean}){
 const [size,setSize]=useState('normal'),[lite,setLite]=useState(false);
 useEffect(()=>{setSize(document.documentElement.dataset.text||'normal');setLite(document.documentElement.dataset.lite==='on')},[]);
 function change(key:'text'|'lite',value:string){
 document.documentElement.dataset[key]=value;
 try{localStorage.setItem('janun-'+key,value)}catch{}
 }
 return <><fieldset><legend>{bn?'লেখার আকার':'Text size'}</legend>{[['normal','সাধারণ','Normal'],['large','বড়','Large'],['larger','আরও বড়','Larger']].map(([v,b,e])=><label key={v}><input type="radio" name="textSize" checked={size===v} onChange={()=>{change('text',v);setSize(v)}}/>{bn?b:e}</label>)}</fieldset>
 <fieldset><legend>{bn?'ডেটা সাশ্রয়':'Data saver'}</legend><label><input type="checkbox" checked={lite} onChange={()=>{change('lite',lite?'off':'on');setLite(!lite)}}/>{bn?'কম ছবি দেখান':'Show fewer images'}</label></fieldset></>
}
