import {it,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import NativeLink from '../src/components/native-link';
import {navigate} from '../src/lib/browser-router';
import {preserveDeviceFrame} from '../src/lib/navigation-href';
afterEach(cleanup);
it('keeps link clicks as real browser navigation without cancelling the click',()=>{const observe=vi.fn();render(<NativeLink href="/services" className="service-card" prefetch={false} onClick={observe}>Browse services</NativeLink>);const link=screen.getByRole('link',{name:'Browse services'});let prevented=true;const check=(event:Event)=>{prevented=event.defaultPrevented;event.preventDefault()};document.addEventListener('click',check,{once:true});fireEvent.click(link);expect(observe).toHaveBeenCalledOnce();expect(prevented).toBe(false);expect(link.getAttribute('href')).toBe('/services');expect(link.className).toBe('service-card');expect(link.hasAttribute('prefetch')).toBe(false);});
it('preserves iframe navigation, query strings and new-tab link behavior',()=>{render(<NativeLink href="/ask?q=passport" target="_blank" rel="noopener">Ask</NativeLink>);const link=screen.getByRole('link',{name:'Ask'});expect(link.getAttribute('href')).toBe('/ask?q=passport');expect(link.getAttribute('target')).toBe('_blank');});
it('blocks executable link destinations and cross-origin imperative navigation',()=>{render(<NativeLink href="javascript:alert(1)">Blocked</NativeLink>);expect(screen.queryByRole('link')).toBeNull();expect(()=>navigate('https://outside.test')).toThrow(/within Janun/);});

it('keeps device-preview navigation in the existing iframe',()=>{expect(preserveDeviceFrame('/services?q=passport','https://janun.test/?frame=1')).toBe('/services?q=passport&frame=1');expect(preserveDeviceFrame('/services','https://janun.test/')).toBe('/services');expect(preserveDeviceFrame('https://epassport.gov.bd/','https://janun.test/?frame=1')).toBe('https://epassport.gov.bd/');});
