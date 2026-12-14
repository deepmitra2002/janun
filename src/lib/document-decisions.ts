import {desc,eq,sql} from 'drizzle-orm';
import {getDb} from '@/db-proxy';
import {documentDecisions} from '../../db/schema';
import {proofDocuments,documentPair,type DocumentDecision} from './proof';
export function validateDecision(body:unknown):body is {left:string;right:string;relation:DocumentDecision['relation'];note:string;expectedVersion:number}{
 if(!body||typeof body!=='object')return false;const b=body as Record<string,unknown>;
 return typeof b.left==='string'&&typeof b.right==='string'&&b.left!==b.right&&proofDocuments.some(d=>d.id===b.left)&&proofDocuments.some(d=>d.id===b.right)&&['left_supersedes','right_supersedes','different_scope','unresolved'].includes(String(b.relation))&&typeof b.note==='string'&&b.note.trim().length>=10&&b.note.length<=1800&&typeof b.expectedVersion==='number'&&Number.isInteger(b.expectedVersion)&&b.expectedVersion>=0;
}
export async function latestDocumentDecisions(){const rows=await getDb().select().from(documentDecisions).where(sql`${documentDecisions.version} = (select max(d.version) from document_decisions d where d.pair = ${documentDecisions.pair})`).orderBy(desc(documentDecisions.createdAt));const seen=new Set<string>();return rows.filter(row=>{if(seen.has(row.pair))return false;seen.add(row.pair);return true}).map(row=>JSON.parse(row.content) as DocumentDecision)}
export async function documentDecisionVersion(left:string,right:string){const rows=await getDb().select().from(documentDecisions).where(eq(documentDecisions.pair,documentPair(left,right))).orderBy(desc(documentDecisions.version)).limit(1);return rows[0]?.version||0}
