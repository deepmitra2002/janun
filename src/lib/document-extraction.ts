export type ExtractedFields={name:string;birthDate:string;parent:string};
export function labelledFields(text:string):ExtractedFields {
 const lines=text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
 function value(labels:string){const pattern=new RegExp('^(?:'+labels+')\\s*[:：]\\s*(.+)$','i');return lines.map(line=>line.match(pattern)?.[1]?.trim()).find(Boolean)||''}
 const date=value('date of birth|birth date|dob|জন্ম তারিখ').replace(/[০-৯]/g,d=>String(d.charCodeAt(0)-0x09e6));
 const match=date.match(/^(\d{4})-(\d{2})-(\d{2})$/)||date.match(/^(\d{2})[/.\-](\d{2})[/.\-](\d{4})$/)?.map((v,i,a)=>i===1?a[3]:i===3?a[1]:v);
 const iso=match?`${match[1]}-${match[2]}-${match[3]}`:'';
 const validDate=iso&&!Number.isNaN(Date.parse(iso))&&new Date(iso).toISOString().slice(0,10)===iso?iso:'';
 return {name:value('full name|name|পুরো নাম|নাম').slice(0,160),birthDate:validDate,parent:value('parent.?s? name|parent name|father.?s? name|mother.?s? name|পিতার নাম|মাতার নাম').slice(0,160)};
}
export function validateDocument(file:File){
 const extension=file.name.split('.').pop()?.toLowerCase();
 if(file.size>10_000_000)throw new Error('Use a file under 10 MB.');
 if(!['pdf','png','jpg','jpeg','txt'].includes(extension||''))throw new Error('Use PDF, PNG, JPEG or a text file.');
 return extension;
}
export async function extractDocument(file:File,language:'eng'|'ben+eng',signal:AbortSignal,onProgress:(message:string)=>void):Promise<string>{
 const extension=validateDocument(file);
 function check(){if(signal.aborted)throw new DOMException('Cancelled','AbortError')}
 check();
 if(extension==='txt'){const text=await file.text();check();return text.slice(0,30000)}
 let worker:Awaited<ReturnType<typeof import('tesseract.js').createWorker>>|undefined;
 let loadingTask:ReturnType<typeof import('pdfjs-dist').getDocument>|undefined;
 const cancel=()=>{void worker?.terminate();void loadingTask?.destroy()};
 signal.addEventListener('abort',cancel,{once:true});
 async function recognize(image:string|HTMLCanvasElement){
  check();
  if(!worker){const {createWorker}=await import('tesseract.js');check();worker=await createWorker(language,1,{workerPath:'/document-tools/worker.min.js',corePath:'/document-tools/core',langPath:'/document-tools/languages',workerBlobURL:false,cacheMethod:'none',logger:message=>onProgress(`${message.status} ${Math.round((message.progress||0)*100)}%`)});check()}
  const result=await worker.recognize(image);check();return result.data.text;
 }
 try{
  if(extension!=='pdf'){
   const bitmap=await createImageBitmap(file);check();
   try{if(bitmap.width*bitmap.height>20_000_000)throw new Error('Use an image under 20 megapixels.');const scale=Math.min(1,2200/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d')!.drawImage(bitmap,0,0,canvas.width,canvas.height);return (await recognize(canvas)).slice(0,30000)}finally{bitmap.close()}
  }
  const pdf=await import('pdfjs-dist');pdf.GlobalWorkerOptions.workerSrc='/document-tools/pdf.worker.min.mjs';check();
  loadingTask=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),useSystemFonts:true});
  const documentPdf=await loadingTask.promise;check();
  if(documentPdf.numPages>5)throw new Error('Use a PDF with five pages or fewer.');
  const parts:string[]=[];
  for(let pageIndex=1;pageIndex<=documentPdf.numPages;pageIndex++){
   check();onProgress(`Page ${pageIndex} / ${documentPdf.numPages}`);const page=await documentPdf.getPage(pageIndex);const content=await page.getTextContent();
   let text=content.items.map(item=>'str' in item?item.str+('hasEOL' in item&&item.hasEOL?'\n':' '):'').join('');
   if(text.trim().length<20){const base=page.getViewport({scale:1});const scale=Math.min(2,2000/Math.max(base.width,base.height));const viewport=page.getViewport({scale});const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);await page.render({canvas,viewport}).promise;text=await recognize(canvas)}
   parts.push(text);page.cleanup();
  }
  return parts.join('\n\n').slice(0,30000);
 }finally{signal.removeEventListener('abort',cancel);await worker?.terminate();await loadingTask?.destroy()}
}
