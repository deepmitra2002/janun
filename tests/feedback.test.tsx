import {describe,it,expect,vi} from 'vitest';
const values=vi.fn().mockResolvedValue(undefined);vi.mock('../src/db-proxy',()=>({getDb:()=>({insert:()=>({values})})}));
import {POST} from '../src/app/api/feedback/route';
const request=(body:unknown,origin='https://janun.example')=>new Request('https://janun.example/api/feedback',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)});
describe('reports',()=>{
 it('persists reports and returns a reference',async()=>{const r=await POST(request({message:'The fee needs checking',service_slug:'land-mutation-fees',reason:'outdated'}));expect(r.status).toBe(201);expect((await r.json() as {id:string}).id).toBeTruthy();expect(values).toHaveBeenCalled()});
 it('rejects cross-origin submissions',async()=>{expect((await POST(request({message:'Some report'},'https://other.example'))).status).toBe(403)});
 it('rejects missing or oversized messages',async()=>{expect((await POST(request({message:'x'}))).status).toBe(400);expect((await POST(request({message:'x'.repeat(2001)}))).status).toBe(400)});
});
