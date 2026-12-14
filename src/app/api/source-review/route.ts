import {env} from 'cloudflare:workers';
import {getDb} from '@/db-proxy';
import {desc,eq} from 'drizzle-orm';
import {sourceRevisions,reports} from '../../../../db/schema';
import {baseEvidence} from '@/lib/guided';
import {currentSources} from '@/lib/source-store';
import {sourceAdminAllowed} from '@/lib/source-admin';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 if(!sourceAdminAllowed(request,env.JANUN_SOURCE_ADMIN_EMAIL))return Response.json({detail:'Sign in with the owner account to review sources.'},{status:403});
 try{const feedback=await getDb().select({id:reports.id,message:reports.message,createdAt:reports.createdAt}).from(reports).where(eq(reports.serviceSlug,'finals-product-trial')).orderBy(desc(reports.createdAt)).limit(50);return Response.json({sources:await currentSources(),feedback},{headers:{'Cache-Control':'no-store'}})}catch{return Response.json({detail:'The source store could not be reached.'},{status:503})}
}
export async function POST(request:Request){
 if(!sourceAdminAllowed(request,env.JANUN_SOURCE_ADMIN_EMAIL))return Response.json({detail:'Owner access is required.'},{status:403});
 if(request.headers.get('origin')!==new URL(request.url).origin)return Response.json({detail:'Invalid origin.'},{status:403});
 let body;try{const raw=await request.text();if(raw.length>8000)return Response.json({detail:'Update too large.'},{status:413});body=JSON.parse(raw)}catch{return Response.json({detail:'Invalid update.'},{status:400})}
 if(!body||typeof body!=='object'||Array.isArray(body))return Response.json({detail:'Invalid update.'},{status:400});
 const baseline=baseEvidence.find(source=>source.id===body.id&&!source.demo);
 const valid=baseline&&Number.isInteger(body.expectedVersion)&&body.expectedVersion>=0&&['quote','explanation_en','explanation_bn','note','observedAt'].every(key=>typeof body[key]==='string'&&body[key].trim().length>0&&body[key].length<=1200)&&/^\d{4}-\d{2}-\d{2}$/.test(body.observedAt)&&!Number.isNaN(Date.parse(body.observedAt))&&new Date(body.observedAt).toISOString().slice(0,10)===body.observedAt;
 if(!valid)return Response.json({detail:'Provide all source fields and a valid review date.'},{status:400});
 try{
  const current=(await currentSources()).find(item=>item.source.id===body.id)!;
  if(current.version!==body.expectedVersion)return Response.json({detail:'This source changed. Reload before publishing.'},{status:409});
  const timestamp=new Date().toISOString(),version=current.version+1;
  const source={...baseline,revision:`review-${version}-${crypto.randomUUID()}`,quote:body.quote.trim(),explanation_en:body.explanation_en.trim(),explanation_bn:body.explanation_bn.trim(),observedAt:body.observedAt};
  await getDb().insert(sourceRevisions).values({id:crypto.randomUUID(),sourceId:source.id,version,content:JSON.stringify(source),note:body.note.trim(),actorId:request.headers.get('oai-authenticated-user-id')!,createdAt:timestamp});
  return Response.json({source,version,note:body.note.trim(),updatedAt:timestamp},{status:201});
 }catch(error){if(String(error).includes('UNIQUE'))return Response.json({detail:'Another review was published. Reload before retrying.'},{status:409});return Response.json({detail:'The review could not be saved.'},{status:503})}
}
