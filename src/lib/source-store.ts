import {desc,eq} from 'drizzle-orm';
import {getDb} from '@/db-proxy';
import {sourceRevisions} from '../../db/schema';
import {baseEvidence,type EvidenceSource} from './guided';
export async function currentSources(){
 const db=getDb();
 return Promise.all(baseEvidence.filter(source=>!source.demo).map(async source=>{
  const rows=await db.select().from(sourceRevisions).where(eq(sourceRevisions.sourceId,source.id)).orderBy(desc(sourceRevisions.version)).limit(1);
  return rows.length?{source:JSON.parse(rows[0].content) as EvidenceSource,version:rows[0].version,note:rows[0].note,updatedAt:rows[0].createdAt}:{source,version:0,note:'Bundled official-form reference',updatedAt:source.observedAt};
 }));
}
