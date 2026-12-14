import {expect,it,afterEach} from 'vitest';
import {render,cleanup} from '@testing-library/react';
import {Language} from '../src/components/language';
import {FeaturedJourneys} from '../src/components/featured-journeys';
import {core} from '../src/lib/demo-story';
import {collectionPath,wantsJourneys} from '../src/lib/journeys';
import {featureAnswer} from '../src/lib/special';
afterEach(cleanup);
it.each([true,false])('links six existing journeys separately from Reality Check, bn=%s',bn=>{
 const {container}=render(<Language.Provider value={{bn,setBn:()=>{}}}><FeaturedJourneys/></Language.Provider>);
 const hrefs=Array.from(container.querySelectorAll('.journey-grid a'),a=>a.getAttribute('href'));
 expect(hrefs).toEqual(core.map(c=>c[2]));
 expect(hrefs.filter(h=>h?.startsWith('/cards/'))).toHaveLength(3);
 expect(container.querySelector('nav [aria-current=page]')?.getAttribute('href')).toBe(collectionPath);
 expect(container.querySelector('nav .journey-reality')?.getAttribute('href')).toBe('/experience');
});
it('matches Core Six queries and keeps service and cost searches separate',()=>{
 for(const q of ['Core Six','core-six','core 6','প্রধান ছয় সেবা','কোর সিক্স','featured journeys']){
  expect(wantsJourneys(q),q).toBe(true);
  expect(featureAnswer(q,'auto')?.request_id).toBe('core-six');
 }
 for(const q of ['passport','NID','TCB','আসল খরচ','six months'])expect(wantsJourneys(q)).toBe(false)
});
