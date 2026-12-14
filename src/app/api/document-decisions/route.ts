import {latestDocumentDecisions} from '@/lib/document-decisions';
export const dynamic='force-dynamic';
export async function GET(){try{return Response.json({decisions:await latestDocumentDecisions()},{headers:{'Cache-Control':'no-store'}})}catch{return Response.json({detail:'Document reviews are unavailable.'},{status:503,headers:{'Cache-Control':'no-store'}})}}
