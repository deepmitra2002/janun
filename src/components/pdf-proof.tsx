'use client';
import {useEffect,useRef,useState} from 'react';
import {useLanguage} from './shell';
import {highlightItems,type ProofDocument} from '@/lib/proof';
type Box={left:number;top:number;width:number;height:number};
export function PdfProof({document:doc,page,quote}:{document:ProofDocument;page:number;quote:string}){
 const {bn}=useLanguage();const canvas=useRef<HTMLCanvasElement>(null);const [boxes,setBoxes]=useState<Box[]>([]),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[rendered,setRendered]=useState(false);
 useEffect(()=>{let active=true;let loading:ReturnType<typeof import('pdfjs-dist').getDocument>|undefined;let rendering:{cancel:()=>void}|undefined;
  setBoxes([]);setBusy(true);setRendered(false);setStatus('');
  void(async()=>{try{const pdf=await import('pdfjs-dist');if(!active)return;pdf.GlobalWorkerOptions.workerSrc='/document-tools/pdf.worker.min.mjs';loading=pdf.getDocument({url:doc.path,useSystemFonts:true});const file=await loading.promise;if(!active)return;const p=await file.getPage(Math.min(Math.max(1,page),file.numPages));const viewport=p.getViewport({scale:1.4});const target=canvas.current;if(!target||!active)return;target.width=viewport.width;target.height=viewport.height;const job=p.render({canvas:target,viewport});rendering=job;await job.promise;const text=await p.getTextContent();if(!active)return;
   const items=text.items.filter((item):item is Extract<typeof item,{str:string}>=>'str' in item);const chosen=highlightItems(items.map(item=>item.str),quote);setBoxes(chosen.map(index=>{const item=items[index];const [x1,y1]=viewport.convertToViewportPoint(item.transform[4],item.transform[5]);const [x2,y2]=viewport.convertToViewportPoint(item.transform[4]+item.width,item.transform[5]+Math.max(item.height,8));return {left:Math.min(x1,x2)/viewport.width*100,top:Math.min(y1,y2)/viewport.height*100,width:Math.abs(x2-x1)/viewport.width*100,height:Math.abs(y2-y1)/viewport.height*100}}));setRendered(true);setStatus(quote?(chosen.length?(bn?'হলুদ অংশে খোঁজা লেখার অবস্থান দেখানো হয়েছে।':'The matching text spans are highlighted in yellow.'):(bn?'এই পৃষ্ঠায় হুবহু লেখা মেলেনি। স্ক্যান বা PDF encoding-এর কারণে হতে পারে; মূল পৃষ্ঠা দেখুন।':'Exact text was not found on this page. Scanning or PDF encoding can prevent matching; inspect the page.')):(bn?'উৎসের পৃষ্ঠা দেখানো হচ্ছে।':'Showing the archived source page.'));
  }catch(e){if(active)setStatus((bn?'PDF দেখানো যায়নি। কপি খুলুন। ':'PDF could not render. Open the copy. ')+(e as Error).message)}finally{if(active)setBusy(false)}})();
  return()=>{active=false;rendering?.cancel();void loading?.destroy()};
 },[doc.id,page,quote,bn]);
 return <section className="pdf-proof"><p role="status">{busy?(bn?'PDF পৃষ্ঠা লোড হচ্ছে…':'Loading PDF page…'):status}</p><div className="pdf-sheet" hidden={!rendered}><canvas ref={canvas} aria-label={(bn?'উৎসের PDF পৃষ্ঠা ':'Source PDF page ')+page}/><div className="pdf-marks" aria-hidden="true">{boxes.map((box,i)=><span key={i} style={{left:box.left+'%',top:box.top+'%',width:box.width+'%',height:box.height+'%'}}/>)}</div></div></section>;
}
