'use client';
import {rcName,tagline} from '@/lib/special';
import {diuId} from '@/lib/diu';
import {DemoMode,ReportExamples} from './report-demos';
import {PrepNav} from "./prep-nav";
import Link from '@/components/native-link';
import {DEMO_MODE} from '@/lib/demo';
import {usePathname} from 'next/navigation';
import {useState,useEffect,useRef,type ReactNode} from 'react';
import {Menu,X,ArrowRight,ShieldCheck,Home,Grid2X2,Search,ClipboardCheck,Ellipsis} from 'lucide-react';
import {GuidedTour} from './guided-tour';
import {DemoLayer} from './demo-layer';
import {DisplayOptions,useDisplay} from './display-options';
import {Language,useLanguage} from './language';
export {useLanguage};
export function Shell({children}:{children:ReactNode}) {
 const [bn,setBn]=useState(true),[menu,setMenu]=useState(false);const path=usePathname();const display=useDisplay();const toggle=useRef<HTMLButtonElement>(null);
 useEffect(()=>{let lang=true;try{lang=localStorage.getItem('janun-language')!=='en'}catch{}setBn(lang);document.documentElement.lang=lang?'bn':'en'},[]);
 useEffect(()=>{setMenu(false)},[path]);
 useEffect(()=>{function syncLanguage(e:StorageEvent){if(e.key==='janun-language'){const value=e.newValue!=='en';setBn(value);document.documentElement.lang=value?'bn':'en'}}window.addEventListener('storage',syncLanguage);return()=>window.removeEventListener('storage',syncLanguage)},[]);
 useEffect(()=>{if(menu)document.querySelector<HTMLAnchorElement>('#main-navigation a')?.focus()},[menu]);
 useEffect(()=>{function escape(e:KeyboardEvent){if(e.key==='Escape'&&menu){setMenu(false);toggle.current?.focus()}}document.addEventListener('keydown',escape);return()=>document.removeEventListener('keydown',escape)},[menu]);
 function change(v:boolean){setBn(v);try{localStorage.setItem('janun-language',v?'bn':'en')}catch{}document.documentElement.lang=v?'bn':'en'}
 const t=(en:string,b:string)=>bn?b:en;
 const nav=[['/',t('Home','হোম')],['/services',t('Find services','সেবা খুঁজুন')],['/ask',t('Ask','প্রশ্ন করুন')],['/readiness',t('My preparation','আমার প্রস্তুতি')],['/more',t('More','আরও')]];
 useEffect(()=>{
 const names:Record<string,string>={"/about": "জানুন সম্পর্কে", "/ask": "প্রশ্ন করুন", "/cards": "ফ্যামিলি কার্ড, কৃষক কার্ড ও টিসিবি", "/case": "আবেদনের প্রস্তুতি", "/categories": "সেবার বিভাগ", "/compare-sources": "উৎস তুলনা", "/contact": "যোগাযোগ", "/disclaimer": "দায়সীমা", "/docs": "ব্যবহার নির্দেশিকা", "/documents": "নথি তুলনা", "/evaluation": "মূল্যায়ন", "/journeys": "পরিকল্পনা", "/local-help": "স্থানীয় সহায়তা", "/notices": "সরকারি নোটিশ", "/prepare": "প্রস্তুতির ধাপ", "/privacy": "গোপনীয়তা", "/proof": "মূল নথির প্রমাণ", "/recover": "আবেদনের সমস্যা", "/services": "সেবা খুঁজুন", "/source-review": "উৎস যাচাই", "/terms": "ব্যবহারের শর্ত", "/updates": "হালনাগাদ তথ্য", "/workspace": "সংরক্ষিত প্রস্তুতি", "/readiness": "আমার প্রস্তুতি", "/sources": "তথ্যের উৎস", "/verify": "তথ্য যাচাই", "/saved": "সংরক্ষিত সেবা", "/admin": "প্রবেশাধিকার"};
 document.title=((bn&&names[path])||nav.find(n=>n[0]===path)?.[1]||document.querySelector('h1')?.textContent||(bn?'নাগরিক সেবা':'Citizen services'))+(bn?' · জানুন':' · Janun')
 },[path,bn]);
 useEffect(()=>{const enter=()=>display.setView('mobile');window.addEventListener('janun-preview',enter);return()=>window.removeEventListener('janun-preview',enter)},[display]);
 if(!display.resolved)return <div className="wrap page"><ReferenceLoading bn={bn} grid/></div>;
 const demo=!display.framed&&display.view!=='desktop';
 const app=<DemoMode.Provider value={demo||display.framed&&typeof window!=="undefined"&&window.name==="janun-device"}><a href="#content" className="skip-link">{t('Skip to content','মূল বিষয়বস্তুতে যান')}</a>
 <header className={path==='/'?'home-header':undefined}><div className="nav wrap"><Link href="/" className="brand" aria-label={t('Janun home','জানুন হোম')}><img src="/ui/logos/janun-logo-bn.svg" width="127" height="40" alt="জানুন"/></Link><nav id="main-navigation" className={menu?'open':''} aria-label={t('Main navigation','মূল নেভিগেশন')}>{nav.map(([href,label])=><Link key={href} href={href} onClick={()=>setMenu(false)} className={(path===href||(href!=='/'&&path.startsWith(href+'/')))?'active':''} aria-current={(path===href||(href!=='/'&&path.startsWith(href+'/')))?'page':undefined}>{label}</Link>)}</nav><div className="nav-actions"><button className="language" aria-label={bn?'Switch to English':'Switch to বাংলা'} onClick={()=>change(!bn)}><span className={bn?'lang-active':''}>বাংলা</span><i/> <span className={!bn?'lang-active':''}>English</span></button><DisplayOptions bn={bn} {...display}/>{!display.framed&&!demo&&<button className="demo-enter" onClick={()=>display.setView('mobile')}>{t('Demo view','ডেমো ভিউ')}</button>}<button ref={toggle} className="mobile-menu icon-btn" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-controls="main-navigation" aria-label={t('Toggle navigation','নেভিগেশন খুলুন বা বন্ধ করুন')}>{menu?<X/>:<Menu/>}</button></div></div></header>
 {DEMO_MODE&&<div className="demo-banner" role="note"><ShieldCheck size={14}/>{t('Confirm details with the official source before applying.','আবেদনের আগে সরকারি উৎস মিলিয়ে নিন।')}</div>}
 <main id="content" tabIndex={-1} className={path==='/'?'home-main':'inner-main'}><PrepNav path={path} bn={bn}/><ReportExamples path={path} bn={bn}/>{children}</main>
 <section className={'source-band'+(path==='/'?' home-source-band':'')}><div className="wrap"><div><ShieldCheck size={28}/><span><strong>{path.endsWith('/'+diuId)?t('Check university sources','বিশ্ববিদ্যালয়ের উৎস দেখুন'):t('Start with the source','সরকারি উৎস দেখুন')}</strong><small>{t('Review the original guidance before you apply.','আবেদনের আগে মূল উৎসের নির্দেশনা নিশ্চিত করুন।')}</small></span></div><Link href="/sources" className="button outline">{t('Explore sources','উৎসের তালিকা দেখুন')}<ArrowRight size={17}/></Link></div></section>
 <footer id="demo-footer" className={path==='/'?'home-footer':undefined}><div className="wrap rc-footer"><Link href="/experience">{rcName(bn)} ↗</Link><p>{tagline(bn)}</p></div><div className="wrap citizen-footer" id="help"><div><strong>{t('Janun • Independent guide','জানুন • স্বাধীন তথ্যসেবা')}</strong><p>{t('Janun is not a government website and does not accept applications.','জানুন সরকারি ওয়েবসাইট নয়। এখানে আবেদন জমা দেওয়া যায় না।')}</p><Link href="/privacy">{t('Privacy','গোপনীয়তা')}</Link> · <Link href="/contact">{t('Contact','যোগাযোগ')}</Link></div><div className="phone-help"><strong>{t("Call for help","সহায়তার নম্বর")}</strong>{[['999','Emergency','জরুরি সেবা'],['333','Public information','সরকারি তথ্য ও সেবা'],['16122','Land services','ভূমি সেবা']].map(([n,en,b])=><a key={n} href={'tel:'+n}>{bn?n.replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[+d]):n} {t(en,b)}</a>)}</div></div><div className="wrap footer-bottom"><span>{t('Janun · Made for Bangladesh','জানুন · বাংলাদেশের জন্য')}</span><button className="tour-replay" onClick={()=>window.dispatchEvent(new Event('janun-replay-tour'))}>{t('Take a quick tour','জানুন পরিচিতি')}</button><Link href="/disclaimer">{t('Independent guidance. Final decisions belong to the authority.','স্বাধীন নির্দেশনা। চূড়ান্ত সিদ্ধান্ত সংশ্লিষ্ট কর্তৃপক্ষের।')}</Link></div></footer><nav className="mobile-bottom" aria-label={t('Quick navigation','দ্রুত নেভিগেশন')}>{[[Home,'/','Home','হোম'],[Grid2X2,'/services','Services','সেবা খুঁজুন'],[Search,'/ask','Ask','প্রশ্ন করুন'],[ClipboardCheck,'/readiness','My prep','আমার প্রস্তুতি'],[Ellipsis,'/more','More','আরও']].map(([Icon,href,en,b])=>{const I=Icon as typeof Home;return <Link href={String(href)} key={String(href)} aria-current={path===href?'page':undefined}><I size={19}/><span>{t(String(en),String(b))}</span></Link>})}</nav><GuidedTour bn={bn}/></DemoMode.Provider>;
 return <Language.Provider value={{bn,setBn:change}}>{demo?<DemoLayer display={display} bn={bn} change={change} path={path}>{app}</DemoLayer>:app}</Language.Provider>
}

import {ReferenceLoading} from './reference-loading';
