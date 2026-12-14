import {currentSources} from '@/lib/source-store';
export const dynamic='force-dynamic';
export async function GET(){
 try{return Response.json({sources:(await currentSources()).map(({source})=>({source})),checkedAt:new Date().toISOString()},{headers:{'Cache-Control':'no-store'}})}
 catch{return Response.json({detail:'Source synchronization is temporarily unavailable.'},{status:503,headers:{'Cache-Control':'no-store'}})}
}
