'use client';
import {publicPath} from '@/lib/public-path';
import {forwardRef,useState,useEffect,type AnchorHTMLAttributes} from 'react';
import {preserveDeviceFrame} from '@/lib/navigation-href';
// Use browser document navigation: the hosted RSC link runtime currently throws
// before navigation. Native anchors also work inside the ChatGPT preview iframe.
type Props=Omit<AnchorHTMLAttributes<HTMLAnchorElement>,'href'>&{href:string;prefetch?:boolean;replace?:boolean;scroll?:boolean};
const NativeLink=forwardRef<HTMLAnchorElement,Props>(function NativeLink({href,prefetch:_prefetch,replace:_replace,scroll:_scroll,...props},ref){
 const [base,setBase]=useState('');useEffect(()=>{if(new URLSearchParams(window.location.search).get('frame')==='1')setBase(window.location.href)},[]);
 href=publicPath(href);
 const destination=base&&(!props.target||props.target==='_self')?preserveDeviceFrame(href,base):href;
 const safe=/^\s*(?:javascript|data|vbscript):/i.test(href)?undefined:destination;
 return <a {...props} href={safe} ref={ref}/>;
});
export default NativeLink;
