import {it,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,cleanup,waitFor} from '@testing-library/react';
import {DocsEditor} from '../src/components/docs-editor';
import {defaultDocs} from '../src/lib/docs-content';
import {defaultVisibility} from '../src/lib/docs-model';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it('saves a draft before allowing publish and preserves the exact edited payload',async()=>{
 let state={revision:0,draft:structuredClone(defaultDocs),published:structuredClone(defaultDocs),visibility:defaultVisibility(),available:true,history:[]};const writes:any[]=[];
 vi.stubGlobal('fetch',vi.fn(async(_url:string,options:any={})=>{if(options.method==='POST'){const body=JSON.parse(options.body);writes.push(body);state={...state,revision:state.revision+1,...(body.action==='save'?{draft:body.content}:{}),...(body.action==='publish'?{published:state.draft}:{})}}return {ok:true,status:200,json:async()=>structuredClone(state)}}));
 render(<DocsEditor/>);await screen.findByRole('button',{name:'Publish saved draft'});fireEvent.change(screen.getByLabelText('English title'),{target:{value:'Reviewed release title'}});expect((screen.getByRole('button',{name:'Publish saved draft'}) as HTMLButtonElement).disabled).toBe(true);fireEvent.click(screen.getByRole('button',{name:'Save draft'}));await screen.findByText('Draft saved. Public content is unchanged.');expect(writes[0].content.title).toBe('Reviewed release title');expect(state.published.title).toBe(defaultDocs.title);fireEvent.click(screen.getByRole('button',{name:'Publish saved draft'}));await screen.findByText('Saved draft published.');expect(writes[1].expectedRevision).toBe(1);expect(state.published.title).toBe('Reviewed release title');
});
it('converts duration into a concrete publishing window and submits a visibility action',async()=>{
 let state={revision:0,draft:defaultDocs,published:defaultDocs,visibility:defaultVisibility(),available:true,history:[]};let write:any;
 vi.stubGlobal('fetch',vi.fn(async(_url:string,options:any={})=>{if(options.method==='POST'){write=JSON.parse(options.body);state={...state,revision:1,visibility:write.visibility}}return {ok:true,status:200,json:async()=>state}}));render(<DocsEditor/>);await screen.findByText('Visibility and schedule');fireEvent.change(screen.getByLabelText('Publish from now for hours'),{target:{value:'6'}});fireEvent.click(screen.getByRole('button',{name:'Set duration from now'}));fireEvent.click(screen.getByRole('button',{name:'Apply visibility'}));await waitFor(()=>expect(write?.action).toBe('visibility'));expect(write.visibility.mode).toBe('scheduled');expect(Date.parse(write.visibility.endsAt)-Date.parse(write.visibility.startsAt)).toBe(6*3600000);
});
