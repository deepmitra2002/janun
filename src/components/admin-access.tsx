'use client';
import {useEffect,useState} from 'react';
import Link from '@/components/native-link';
import {AdminPanel} from './admin';
export function AdminAccess(){
 const [authorized,allow]=useState(false);
 useEffect(()=>{
  const controller=new AbortController();
  fetch('/api/admin/overview',{cache:'no-store',signal:controller.signal})
   .then(async response=>{if(response.ok&&(await response.json() as {username?:string}).username&&!controller.signal.aborted)allow(true)})
   .catch(()=>{});
  return ()=>controller.abort();
 },[]);
 if(authorized)return <AdminPanel/>;
 return <section className="wrap page"><h1>এই পাতায় প্রবেশাধিকার নেই</h1><p>সরকারি সেবার তথ্য জানতে সেবার তালিকা দেখুন।</p><Link className="button dark" href="/services">সেবা খুঁজুন</Link></section>;
}
