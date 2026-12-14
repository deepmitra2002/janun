import {LiveDocs} from '@/components/live-docs';
import {getDocsState} from '@/server/docs';
import {docsAvailable} from '@/lib/docs-model';
export const dynamic='force-dynamic';
export const revalidate=0;
export const metadata={title:'ব্যবহার নির্দেশিকা'};
export default async function Page(){
 try{const state=await getDocsState();if(!docsAvailable(state.visibility))return <div className="wrap page"><h1>Not available · এখন উন্মুক্ত নয়</h1><p>Documentation is outside its public availability window.</p><a className="button outline" href="/docs/edit">Administrator editor</a></div>;return <LiveDocs initial={state.published} initialPublishedAt={state.publishedAt}/>}
 catch{return <div className="wrap page"><h1>Documentation temporarily unavailable</h1><p>Please try again. Public service guides remain available.</p><a href="/services">Open services</a></div>}
}
