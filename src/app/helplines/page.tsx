'use client';
import {useLanguage} from '@/components/language';
export default function Page(){
 const {bn}=useLanguage();
 return <main className="wrap page"><h1>{bn?'জরুরি ও সহায়তা নম্বর':'Helplines'}</h1>
 <section className="panel">{[['999','জরুরি পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্স','Emergency police, fire and ambulance'],['333','সরকারি সেবা ও তথ্য','Government information'],['16122','ভূমিসেবা','Land services'],['1098','শিশু সহায়তা','Child helpline'],['109','নারী ও শিশু নির্যাতন প্রতিরোধ','Violence against women and children']].map(([number,b,e])=><p key={number}><a className="button outline" href={'tel:'+number}>{bn?number.replace(/\d/g,x=>'০১২৩৪৫৬৭৮৯'[+x]):number}</a> {bn?b:e}</p>)}
 <a className="text-link" href="https://mohpw.gov.bd/pages/static-pages/694032a935ce18e1c0560276">{bn?'সরকারি হটলাইন তালিকা':'Official hotline directory'} ↗</a> · <a className="text-link" href="https://dss.dhakadiv.gov.bd/pages/static-pages/6995d18535ce18e1c07a81c4">{bn?'শিশু সহায়তা':'Child support'} ↗</a></section></main>
}
