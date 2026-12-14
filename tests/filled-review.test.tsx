import {expect,it} from "vitest";
import data from "../public/demo-data.json";
import type {DemoData} from "../src/lib/demo";
import {applyFilledReview} from "../src/lib/filled-review";
import {withResearch} from "../src/lib/review-additions";
import {citizenCopy} from "../src/lib/citizen-text";
import reviews from "../src/lib/filled-review.json";
const records=(data as unknown as DemoData).services;
it("matches every reviewed field and all references in the December register",()=>{
 let fields=0,links=0;
 expect(records).toHaveLength(271);
 for(const s of records){
  const updated=applyFilledReview(withResearch(s));
  const r=citizenCopy(updated);
  expect(applyFilledReview(updated)).toBe(updated);
  expect(r.fieldReview,s.slug).toBeTruthy();
  const row=reviews[s.slug as keyof typeof reviews];
  for(const [k,item] of Object.entries(row.changes)){
   const name=k as import("../src/lib/api").ReviewKey;
   const value=r[name];
   expect(Array.isArray(value)?value.join(" • "):value,s.slug).toBe(item.text);
   expect(item.text.trim()).toBeTruthy();
   fields++;
   for(const [title,publisher,url] of item.links){
    expect(r.fieldReview?.links[name]).toContainEqual({title,publisher,url});
    expect(r.sources.some(source=>source.url===url)).toBe(true);
    expect(new URL(url).protocol).toMatch(/^https?:$/);
    links++;
   }
  }
 }
 expect([fields,links]).toEqual([910,1232]);
});
it("retains approved claims and later edits",()=>{
 const edit={...records[0],fees:"local correction"};
 expect(applyFilledReview(edit).fees).toBe(edit.fees);
 const current={...records[0],verification_status:"current" as const};
 expect(applyFilledReview(current)).toBe(current);
});

import {render,fireEvent} from "@testing-library/react";
import {ResearchNote} from "../src/components/research-note";
it("displays local conditions, confidence warnings and field links on the guide",()=>{
 const list=records.map(s=>applyFilledReview(withResearch(s)));
 for(const state of ["low","filled-local-variation","filled-notice-based","filled-not-applicable"]){
  const service=list.find(s=>s.fieldReview?.confidence===state||s.fieldReview?.status===state)!;
  const info=service.fieldReview!;
  const {container,unmount}=render(<ResearchNote service={service} bn/>);
  expect(container.textContent).toContain(info.area);
  expect(container.textContent).toContain(info.note);
  if(state==="low")expect(container.querySelector(".date-warning")).toBeTruthy();
  fireEvent.click(container.querySelector("summary")!);
  expect(container.querySelector("details")?.open).toBe(true);
  expect(container.querySelectorAll("a").length).toBe(Object.values(info.links).flat().length);
  unmount();
 }
});
