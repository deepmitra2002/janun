import {FeaturedJourneys} from '@/components/featured-journeys';
import {Directory} from '@/components/directory';
export const metadata={title:'সেবা খুঁজুন'};
export default async function Page({searchParams}:{searchParams:Promise<{q?:string|string[];collection?:string}>}){
 const {q,collection}=await searchParams;
 if(collection==='core-six')return <FeaturedJourneys/>;
 return <Directory initialQuery={(Array.isArray(q)?q[0]:q)?.slice(0,200)||''}/>
}
