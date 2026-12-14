import {env} from 'cloudflare:workers';
import {generationStatus} from './generation';
import {sourceAdminAllowed} from '@/lib/source-admin';
import {defaultDocs} from '@/lib/docs-content';
import {defaultVisibility,docsAvailable,validateContent,validateVisibility,contentMarkdown,type DocContent,type DocVisibility} from '@/lib/docs-model';
import {database,first,rows,catalogue,counts} from './catalogue';
import {sameOrigin,HttpError} from './backend-validation';
export type DocsState={revision:number;draft:DocContent;published:DocContent;visibility:DocVisibility;updatedAt:string;publishedAt:string};
type StateRow={revision:number;draft:string;published:string;visibility:string;updated_at:string;published_at:string};
export async function getDocsState():Promise<DocsState>{
 const row=await first<StateRow>('SELECT * FROM docs_state WHERE id=?','main');
 if(!row)return {revision:0,draft:defaultDocs,published:defaultDocs,visibility:defaultVisibility(),updatedAt:'2026-12-07T00:00:00.000Z',publishedAt:'2026-12-07T00:00:00.000Z'};
 return {revision:row.revision,draft:JSON.parse(row.draft),published:JSON.parse(row.published),visibility:JSON.parse(row.visibility),updatedAt:row.updated_at,publishedAt:row.published_at};
}
export async function docsMetrics(){const [data,count,feedback,reviewed]=await Promise.all([catalogue(),counts(),first<{n:number}>('SELECT count(*) n FROM reports'),first<{n:number}>("SELECT count(*) n FROM catalogue_versions WHERE status='published' AND review_due>?",new Date().toISOString())]);return {services:data.services.length,categories:data.categories.length,sourceUrls:new Set(data.services.flatMap(s=>[s.official_url,...s.sources.map(x=>x.url)]).filter(Boolean)).size,storedSources:count.sources,reviewedSources:reviewed?.n||0,feedbackRecords:feedback?.n||0,checkedAt:new Date().toISOString(),generationConfigured:generationStatus(env).configured,users:'Not collected',events:'Editorial audit and feedback only'};}
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Vary':'Cookie'}});
export async function docsApi(request:Request,path:string):Promise<Response>{try{
 const isAdmin=sourceAdminAllowed(request,env.JANUN_SOURCE_ADMIN_EMAIL);
 if(path.startsWith('/admin/docs')){
  if(!isAdmin)throw new HttpError(request.headers.get('oai-authenticated-user-id')?403:401,'Sign in with an authorized owner account to edit documentation.');
  const state=await getDocsState();
  if(request.method==='GET')return json({...state,available:docsAvailable(state.visibility),history:await rows('SELECT id,revision,action,note,created_at FROM docs_history ORDER BY revision DESC LIMIT 30')});
  sameOrigin(request);const raw=await request.text();if(raw.length>2500000)throw new HttpError(413,'Documentation exceeds the size limit.');let body;try{body=JSON.parse(raw)}catch{throw new HttpError(400,'Provide valid JSON.');}
  if(!body||!Number.isInteger(body.expectedRevision)||body.expectedRevision!==state.revision)throw new HttpError(409,'Documentation changed. Reload before saving to avoid overwriting another edit.');
  if(!['save','publish','visibility','restore'].includes(body.action))throw new HttpError(422,'Choose a valid documentation action.');
  const note=typeof body.note==='string'?body.note.trim().slice(0,500):'';
  let draft=state.draft,published=state.published,visibility=state.visibility;
  if(body.action==='save')draft=validateContent(body.content);
  if(body.action==='publish'){published=validateContent(state.draft);}
  if(body.action==='visibility')visibility=validateVisibility(body.visibility);
  if(body.action==='restore'){const row=await first<{content:string}>('SELECT content FROM docs_history WHERE id=?',String(body.historyId));if(!row)throw new HttpError(404,'Revision not found.');draft=validateContent(JSON.parse(row.content));}
  const time=new Date().toISOString(),actor=request.headers.get('oai-authenticated-user-id')!,db=database();
  // Initialize once, then every write is an atomic revision compare-and-swap.
  await db.prepare('INSERT OR IGNORE INTO docs_state (id,revision,draft,published,visibility,updated_at,published_at) VALUES (?,0,?,?,?,?,?)').bind('main',JSON.stringify(state.draft),JSON.stringify(state.published),JSON.stringify(state.visibility),state.updatedAt,state.publishedAt).run();
  const result=await db.batch([
   db.prepare('UPDATE docs_state SET revision=revision+1,draft=?,published=?,visibility=?,updated_at=?,published_at=? WHERE id=? AND revision=?').bind(JSON.stringify(draft),JSON.stringify(published),JSON.stringify(visibility),time,body.action==='publish'?time:state.publishedAt,'main',state.revision),
   db.prepare('INSERT INTO docs_history (id,revision,action,content,note,actor_id,created_at) SELECT ?,?,?,?,?,?,? WHERE changes()=1').bind(crypto.randomUUID(),state.revision+1,body.action,JSON.stringify(body.action==='publish'?published:draft),note||body.action,actor,time),
   db.prepare('INSERT INTO catalogue_audit (id,actor_id,action,target,note,created_at) SELECT ?,?,?,?,?,? WHERE changes()=1').bind(crypto.randomUUID(),actor,'docs.'+body.action,'main',note||body.action,time)
  ]);
  if(!result[0].meta.changes)throw new HttpError(409,'Another editor saved first. Reload before saving.');
  return json({...await getDocsState(),available:docsAvailable(visibility)});
 }
 if(request.method!=='GET')throw new HttpError(405,'Method not allowed.');
 const state=await getDocsState();if(!docsAvailable(state.visibility))return json({detail:'Documentation is not available in the current publishing window.'},403);
 if(path==='/docs/markdown')return new Response(contentMarkdown(state.published),{headers:{'Content-Type':'text/markdown; charset=utf-8','Content-Disposition':'attachment; filename="janun-docs.md"','Cache-Control':'no-store'}});
 if(path==='/docs/metrics')return json(await docsMetrics());
 if(path!=='/docs')throw new HttpError(404,'Documentation endpoint not found.');
 return json({content:state.published,publishedAt:state.publishedAt,revision:state.revision,metrics:await docsMetrics()});
 }catch(error){return json({detail:error instanceof Error?error.message:'Documentation could not be loaded.'},error instanceof HttpError?error.status:422)}}
