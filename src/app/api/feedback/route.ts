import {getDb} from '@/db-proxy';
import {reports} from '../../../../db/schema';
export async function POST(request:Request){
 const origin=request.headers.get('origin');if(!origin||origin!==new URL(request.url).origin)return Response.json({detail:'Invalid request origin.'},{status:403});
 if(Number(request.headers.get('content-length')||0)>12000)return Response.json({detail:'Message too large.'},{status:413});
 let body;try{const raw=await request.text();if(raw.length>6000)return Response.json({detail:'Message too large.'},{status:413});body=JSON.parse(raw)}catch{return Response.json({detail:'Invalid message.'},{status:400})}
 if(!body||typeof body!=='object'||Array.isArray(body))return Response.json({detail:'Invalid message.'},{status:400});
 const message=typeof body.message==='string'?body.message.trim():'';const service=typeof body.service_slug==='string'?body.service_slug.slice(0,120):null;
 const reason=['outdated','incorrect','missing','other'].includes(body.reason)?body.reason:'other';
 if(message.length<5||message.length>2000)return Response.json({detail:'Please enter 5–2000 characters.'},{status:400});
 try{const id=crypto.randomUUID();await getDb().insert(reports).values({id,serviceSlug:service,reason,message:['General feedback','Information correction','Suggest a service','Technical issue'].includes(body.topic)?'['+body.topic+'] '+message:message,createdAt:new Date().toISOString(),status:'pending'});return Response.json({id,message:'Report received for review. Reference: '+id},{status:201})}catch{return Response.json({detail:'Report could not be saved. Please try again.'},{status:503})}
}
