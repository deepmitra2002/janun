'use client';
import {useLanguage} from './shell';
import type {EvidenceSource} from '@/lib/guided';
export function EvidenceProof({source}:{source:EvidenceSource}){
 const {bn}=useLanguage();
 return <details className="evidence-proof"><summary>{bn?'কেন এই প্রস্তুতি? উৎস দেখুন':'Why this preparation? View evidence'}</summary><div><strong>{source.title}</strong><blockquote>{source.quote}</blockquote><p>{bn?source.explanation_bn:source.explanation_en}</p><small>{bn?'পৃষ্ঠা':'Page'} {source.page} · {bn?'দেখা হয়েছে':'Observed'} {source.observedAt} · {source.revision}</small>{source.demo?<p className="demo-label">{bn?'কাল্পনিক ডেমো উৎস':'Fictional demonstration source'}</p>:<a href={source.url+'#page='+encodeURIComponent(source.page.split(/[–,]/)[0])} target="_blank" rel="noopener noreferrer">{bn?'মূল সরকারি ফরম খুলুন':'Open the official form'}</a>}</div></details>;
}
