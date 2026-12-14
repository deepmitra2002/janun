import {beforeEach,it,expect,vi} from 'vitest';
import {baseEvidence} from '../src/lib/guided';
const {values,current}=vi.hoisted(()=>({values:vi.fn(),current:vi.fn()}));
vi.mock('cloudflare:workers',()=>({env:{JANUN_SOURCE_ADMIN_EMAIL:'owner@example.com'}}));
vi.mock('../src/db-proxy',()=>({getDb:()=>({insert:()=>({values}),select:()=>({from:()=>({where:()=>({orderBy:()=>({limit:async()=>[{id:'trial-1',message:'Self-reported fixture',createdAt:'2026-12-05'}]})})})})})}));
vi.mock('../src/lib/source-store',()=>({currentSources:current}));
import {GET,POST} from '../src/app/api/source-review/route';
const payload={id:baseEvidence[0].id,expectedVersion:0,quote:'Test revised source',explanation_en:'Reviewed test',explanation_bn:'পরীক্ষা',note:'Test publication',observedAt:'2026-12-05'};
function request(body:unknown=payload,owner=true,origin='https://janun.example'){return new Request('https://janun.example/api/source-review',{method:'POST',headers:{origin,'content-type':'application/json',...(owner?{'oai-authenticated-user-id':'test-owner','oai-authenticated-user-email':'owner@example.com'}:{})},body:JSON.stringify(body)})}
beforeEach(()=>{values.mockReset().mockResolvedValue(undefined);current.mockReset().mockResolvedValue([{source:baseEvidence[0],version:0}])});
it('blocks public source edits and cross-origin owner requests',async()=>{
 expect((await GET(new Request('https://janun.example/api/source-review'))).status).toBe(403);
 expect((await POST(request(payload,false))).status).toBe(403);
 expect((await POST(request(payload,true,'https://other.example'))).status).toBe(403);
 expect(values).not.toHaveBeenCalled();
});
it('publishes a new audited revision with the original official URL retained',async()=>{
 const response=await POST(request({...payload,url:'https://malicious.example'}));expect(response.status).toBe(201);
 const result=await response.json() as {version:number;source:typeof baseEvidence[number]};expect(result.version).toBe(1);expect(result.source.url).toBe(baseEvidence[0].url);expect(result.source.revision).not.toBe(baseEvidence[0].revision);
 expect(values.mock.calls[0][0].actorId).toBe('test-owner');expect(values.mock.calls[0][0].note).toBe(payload.note);
});
it('rejects stale edits, malformed bodies and conflicting simultaneous writes',async()=>{
 expect((await POST(request({...payload,expectedVersion:9}))).status).toBe(409);
 expect((await POST(request(null))).status).toBe(400);
 values.mockRejectedValueOnce(new Error('UNIQUE constraint failed'));
 expect((await POST(request())).status).toBe(409);
});

it('lets only the owner read received task results',async()=>{
 const response=await GET(request());expect(response.status).toBe(200);const body=await response.json() as {feedback:{id:string}[]};expect(body.feedback[0].id).toBe('trial-1');
});
