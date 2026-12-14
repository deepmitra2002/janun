export function preserveDeviceFrame(href:string,base:string){
 const current=new URL(base),target=new URL(href,base);
 if(current.searchParams.get('frame')==='1'&&target.origin===current.origin&&!target.searchParams.has('frame')){target.searchParams.set('frame','1');return target.pathname+target.search+target.hash;}
 return href;
}
