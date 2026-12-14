import {beforeEach,it,expect,vi} from 'vitest';
import {meritDocument,documentPair} from '../src/lib/proof';
const {values,version}=vi.hoisted(()=>({values:vi.fn(),version:vi.fn()}));
vi.mock('cloudflare:workers',()=>({env:{JANUN_SOURCE_ADMIN_EMAIL:'owner@example.com'}}));
vi.mock('../src/db-proxy',()=>({getDb:()=>({insert:()=>({values})})}));
vi.mock('../src/lib/document-decisions',async(importOriginal)=>{const actual=await importOriginal<typeof import('../src/lib/document-decisions')>();return {...actual,documentDecisionVersion:version}});
import {GET,POST} from '../src/app/api/document-review/route';
const body={left:meritDocument,right:'58ea433bb238513240bdb3c5',relation:'different_scope',note:'Test review with exact scope',expectedVersion:0};
function request(payload:unknown=body,owner=true,origin='https://janun.example'){return new Request('https://janun.example/api/document-review',{method:'POST',headers:{origin,'content-type':'application/json',...(owner?{'oai-authenticated-user-id':'owner-id','oai-authenticated-user-email':'owner@example.com'}:{})},body:JSON.stringify(payload)})}
beforeEach(()=>{values.mockReset().mockResolvedValue(undefined);version.mockReset().mockResolvedValue(0)});
it('blocks anonymous and cross-origin writes',async()=>{expect((await POST(request(body,false))).status).toBe(403);expect((await POST(request(body,true,'https://other.example'))).status).toBe(403);expect(values).not.toHaveBeenCalled()});
it('rejects unknown archives, same-document pairs and invalid relations',async()=>{expect((await POST(request({...body,left:'../../secret'}))).status).toBe(400);expect((await POST(request({...body,right:body.left}))).status).toBe(400);expect((await POST(request({...body,relation:'automatically_approved'}))).status).toBe(400)});
it('appends an audited decision and protects against stale or conflicting publication',async()=>{const r=await POST(request());expect(r.status).toBe(201);expect(values.mock.calls[0][0]).toMatchObject({version:1,pair:documentPair(body.left,body.right),actorId:'owner-id'});version.mockResolvedValueOnce(1);expect((await POST(request())).status).toBe(409);values.mockRejectedValueOnce(new Error('UNIQUE constraint'));expect((await POST(request())).status).toBe(409)});
it('exposes review permission without granting anonymous ownership',async()=>{const r=await GET(new Request('https://janun.example/api/document-review'));expect(await r.json()).toEqual({canReview:false})});
