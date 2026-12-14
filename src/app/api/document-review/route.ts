import {env} from 'cloudflare:workers';
import {sourceAdminAllowed} from '@/lib/source-admin';
import {validateDecision,documentDecisionVersion} from '@/lib/document-decisions';
import {getDb} from '@/db-proxy';
import {documentDecisions} from '../../../../db/schema';
import {documentPair,type DocumentDecision} from '@/lib/proof';
export async function GET(request:Request){return Response.json({canReview:sourceAdminAllowed(request,env.JANUN_SOURCE_ADMIN_EMAIL)},{headers:{'Cache-Control':'no-store'}})}
export async function POST(request:Request){
 if(!sourceAdminAllowed(request,env.JANUN_SOURCE_ADMIN_EMAIL))return Response.json({detail:'Owner access required.'},{status:403});
 if(request.headers.get('origin')!==new URL(request.url).origin)return Response.json({detail:'Invalid origin.'},{status:403});
 let body;try{const raw=await request.text();if(raw.length>6000)return Response.json({detail:'Review too large.'},{status:413});body=JSON.parse(raw)}catch{return Response.json({detail:'Invalid review.'},{status:400})}
 if(!validateDecision(body))return Response.json({detail:'Select two archives, a relation and a review note of 10–1800 characters.'},{status:400});
 try{const current=await documentDecisionVersion(body.left,body.right);if(current!==body.expectedVersion)return Response.json({detail:'This review changed. Reload before publishing.'},{status:409});const timestamp=new Date().toISOString();const decision:DocumentDecision={pair:documentPair(body.left,body.right),left:body.left,right:body.right,version:current+1,relation:body.relation,note:body.note.trim(),reviewedAt:timestamp};await getDb().insert(documentDecisions).values({id:crypto.randomUUID(),pair:decision.pair,version:decision.version,content:JSON.stringify(decision),actorId:request.headers.get('oai-authenticated-user-id')!,createdAt:timestamp});return Response.json({decision},{status:201})}catch(error){return Response.json({detail:String(error).includes('UNIQUE')?'A simultaneous review was published. Reload.':'The review could not be saved.'},{status:String(error).includes('UNIQUE')?409:503})}
}
