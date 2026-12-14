'use client';
import {preserveDeviceFrame} from './navigation-href';
export function navigate(href:string,replace=false){
 const target=new URL(preserveDeviceFrame(href,window.location.href),window.location.href);
 if(target.origin!==window.location.origin||!['http:','https:'].includes(target.protocol))throw new Error('Choose a page within Janun.');
 if(replace)window.location.replace(target.href);else window.location.assign(target.href);
}
const router={push:(href:string)=>navigate(href),replace:(href:string)=>navigate(href,true),back:()=>window.history.back(),forward:()=>window.history.forward(),refresh:()=>window.location.reload(),prefetch:()=>{}};
export function useBrowserRouter(){return router;}
