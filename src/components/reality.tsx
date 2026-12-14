"use client";
import {englishDocument} from '@/lib/visit-copy';
import {documentKeys,offices,disclosure,costLabels} from '@/lib/report-examples';
import {feeTier,rcName} from '@/lib/special';
import {median,prefix,docNames} from '@/lib/report-examples';
const params=()=>new URLSearchParams(typeof window==='undefined'?'':window.location.search);
import {DemoMode,RealityExamples} from './report-demos';
import {useContext} from 'react';
import {forCell} from '@/lib/report-examples';
function syncCell(title:string,service:string,area:string,location:string,n?:number){
 const target=window.name==='janun-device'?window.parent:window;
 const id=requestAnimationFrame(()=>target.postMessage({type:'janun-cell',title,location,n,service,area,count:forCell(service,area).length},window.location.origin));
 return ()=>cancelAnimationFrame(id)
}
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import { Printer, UsersRound, TriangleAlert } from "lucide-react";
import { bangla, latinDigits } from "@/lib/citizen-text";
import { areas, cases, monthNow } from "@/lib/reality";
import type { Result } from "@/app/api/reality/route";
import { useLanguage } from "./language";
import "./reality.css";

type Props = { slug: string; name: string; standalone?:boolean };
export function Reality({ slug, name, standalone }: Props) {
  const options = cases(slug);
  const [service, set] = useState(()=>options.find(x=>x===params().get("service"))||options[0]);
  const [selectedArea, choose] = useState<string>(()=>areas.find(x=>x===params().get("area"))||"");
  const { bn } = useLanguage(),
    t = (en: string, b: string) => (bn ? b : en);
  const demoMode=useContext(DemoMode);
  const area = demoMode && options[0] === 'birth' && params().get('demo') === 'savar' ? 'savar' : selectedArea;
  function changeCell(task:string,place:string){
    const url=new URL(window.location.href);
    url.searchParams.delete('demo');url.searchParams.set('service',task);
    if(place)url.searchParams.set('area',place);else url.searchParams.delete('area');
    history.replaceState(history.state,'',url);set(task);choose(place)
  }
  useEffect(()=>{if(demoMode&&!area&&service)return syncCell(name,service,area,bn?'এলাকা বাছুন':'Choose area')},[area,name,bn,service,demoMode]);
  if (!options.length) return null;
  const labels: Record<string, string> = {
    birth: t(
      "Birth record · name or other non-DOB correction",
      "জন্মনিবন্ধন · নাম বা জন্মতারিখ ছাড়া অন্য তথ্য সংশোধন",
    ),
    birthDate: t("Date of birth correction", "জন্মতারিখ সংশোধন"),
    birthEarly: t(
      "New registration within 45 days",
      "নতুন নিবন্ধন · ৪৫ দিনের মধ্যে",
    ),
    birthLate: t(
      "After 45 days up to 5 years",
      "নিবন্ধন · ৪৫ দিনের পর থেকে ৫ বছর পর্যন্ত",
    ),
    birthOlder: t("After 5 years", "নিবন্ধন · ৫ বছরের পরে"),
    passport: t(
      "Domestic e-passport · regular, 48 pages, 5 years",
      "দেশে ই-পাসপোর্ট · সাধারণ, ৪৮ পৃষ্ঠা, ৫ বছর",
    ),
    correction: t(
      "NID · printed information correction incl. VAT",
      "এনআইডি · কার্ডের তথ্য সংশোধন, ভ্যাটসহ",
    ),
    newNid: t("New NID", "নতুন এনআইডি"),
  };
  const names = [
    t("Savar, Dhaka", "সাভার, ঢাকা"),
    t("Dhaka city", "ঢাকা শহর"),
    t("Other areas combined", "অন্যান্য এলাকা একত্রে"),
  ];
  const title = labels[service] || name;
  return (
    <section className="panel rc" id="reality-check">
      <h2>
        <UsersRound aria-hidden />
        {standalone?t('Compare your visit','অভিজ্ঞতা মিলিয়ে দেখুন'):rcName(bn)}
      </h2>
      {options.length > 1 ? (
        <label>
          {t("Select the exact service", "কোন কাজটি করেছেন বা করতে চান?")}
          <select
            aria-label={t("Service", "সেবার ধরন")}
            value={service}
            onChange={(e) => changeCell(e.target.value,area)}
          >
            {options.map((o) => (
              <option key={o} value={o}>
                {labels[o]}
              </option>
            ))}
          </select>
          <strong>{title}</strong>
        </label>
      ) : (
        <strong>{title}</strong>
      )}
      <label>
        {t("Office area", "অফিসের এলাকা")}
        <select value={area} onChange={(e) => changeCell(service,e.target.value)}>
          <option value="">{t("Choose your area","আপনার এলাকা বাছুন")}</option>{areas.map((a, i) => (
            <option key={a} value={a}>
              {names[i]}
            </option>
          ))}
        </select>
      </label>
      {!area&&<><button disabled className="button dark">{t('Report my experience - 30 seconds','আমার অভিজ্ঞতা জানান - ৩০ সেকেন্ড')}</button><p>{t('Choose the office area first.','আগে অফিসের এলাকা বাছুন।')}</p></>}
      {!demoMode&&forCell(service,'savar').length>0&&<button className="button outline" onClick={()=>{changeCell(service,area||'savar');window.dispatchEvent(new Event('janun-preview'))}}>{t('See demo experiences','ডেমো অভিজ্ঞতা দেখুন')}</button>}
      {area&&<Report
        key={service + area + String(demoMode)}
        {...{
          service,
          area,
          name,
          slug,
          title,
          location: names[areas.findIndex((a) => a === area)],
        }}
      />}
    </section>
  );
}
function Report({
  service,
  area,
  name,
  slug,
  title,
  location,
}: Props & { service: string; area: string; title: string; location: string }) {
  const { bn } = useLanguage(),
    t = (en: string, b: string) => (bn ? b : en);
  const [result, show] = useState<Result>(),
    [retry, reload] = useState(0),
    [error, fail] = useState(false);
  const demoMode=useContext(DemoMode);
  const action=params().get('action')==='preview'&&!demoMode?null:params().get('action');
  const [open, toggle] = useState(action==='report'||action==='preview'),
    [busy, wait] = useState(false),
    [more, expand] = useState(false);
  const [errors, validate] = useState<Record<string, string>>({});
  useEffect(()=>{if(demoMode)return syncCell(title,service,area,location,result?.real.n)},[title,service,area,location,result,demoMode]);
  const rows=forCell(service,area),preview=demoMode&&action==='preview'&&rows.length>0;
  const [notice,tell]=useState('');
  const [card,setCard]=useState(action==='card');
  useEffect(()=>{
    if(!result)return;
    const target=action==='card'?'.rc-card':action==='preview'||action==='report'?'.rc form':demoMode&&params().has('area')||params().get('demo')==='savar'?'.rc-figures':window.location.hash==='#experience'?'#experience':'';
    if(target)requestAnimationFrame(()=>document.querySelector(target)?.scrollIntoView?.({block:'start'}))
  },[result]);
  const key = "janun-report-" + service + "-" + area;
  const [done, thank] = useState(() => {
    try {
      return !!sessionStorage.getItem(key);
    } catch {
      return false;
    }
  });
  useEffect(() => {
    let active = true;
    fetch("/api/reality?" + new URLSearchParams({ service, area }), {
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
        if (active) show(data as Result);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [service, area, retry]);
  const success = done && (
    <p role="status">
      {t(
        "Submitted for review. It will count only after approval.",
        "পর্যালোচনার জন্য জমা হয়েছে। অনুমোদনের পর হিসাবে যোগ হবে।",
      )}
    </p>
  );
  if (error)
    return (
      <>
        {success}
        <p role="alert">{t("Could not load reports.", "তথ্য লোড করা যায়নি।")}</p>
        <button
          className="button outline"
          onClick={() => {
            fail(false);
            reload(retry + 1);
          }}
        >
          {t("Retry", "আবার চেষ্টা করুন")}
        </button>
      </>
    );
  if (!result) return <p role="status">{t("Loading reports…", "তথ্য আসছে…")}</p>;
  const { info, real } = result;
  const keys=documentKeys(service);
  const docs:Record<string,string>=Object.fromEntries(keys.map(key=>[key,docNames[key][bn?0:1]]));
  const checklist=[...new Set(info.docs.map((d,i)=>(bn?bangla(d):englishDocument(slug,i,d)).trim()).filter(Boolean))];
  info.docs.forEach((d,i)=>{const title=bn?bangla(d):englishDocument(slug,i,d);if(!rows.length&&!Object.values(docs).includes(title))docs[i]=title});
  const header=bn?disclosure[0]:prefix;
  const num = (v: number) => v.toLocaleString(bn ? "bn-BD" : "en-US");
  const money = (v: number) => (bn ? "৳" : "Tk ") + num(v);
  const official=service==='correction'?feeTier(bn):info.fee==null?info.detail||t('Confirm with the office','অফিসে নিশ্চিত করুন'):money(info.fee);
  const times:Record<string,string>={
   birth:'The decision period depends on when the correction is requested. Check the registrar’s instructions.',
   birthDate:'Check the decision period with the birth registrar.',
   correction:'Timing depends on the field and checks required. Confirm with the election office.',
   'team-deep-hsf-001':'No fixed national processing period. Selection and available allocations apply.',
   'e-mutation-application':'28 working days in the published process. Confirm locally.'
  };
  const duration=!bn&&times[service]?times[service]:info.time?(bn?bangla(info.time).replace(/days?/gi,'দিন'):info.time):t('Confirm with the office','অফিসে নিশ্চিত করুন');
  const exact=new URL('/experience',window.location.origin);
  exact.searchParams.set('service',service);exact.searchParams.set('area',area);
  const demoLine=demoMode&&rows.length?header+'\n'+num(rows.length)+t(' experiences · Median','টি অভিজ্ঞতা · মধ্যক')+' '+money(median('amount',rows))+' · '+num(median('days',rows))+t(' days',' দিন'):'';
  const message=[demoLine,t("Janun Card","জানুন কার্ড"),title,location,t('Official fee','সরকারি ফি')+' '+official,t('Official time','সরকারি সময়')+' '+duration,...checklist,t('Approved reports','অনুমোদিত প্রতিবেদন')+' '+num(real.n),real.stats?t("Real median","আসল মধ্যক")+" "+money(real.stats.amount.median)+" · "+num(real.stats.days.median)+t(" days"," দিন"):t("Five approved reports required","৫টি অনুমোদিত প্রতিবেদন প্রয়োজন"),info.url,exact.href].filter(Boolean).join('\n');
  async function share(native:boolean){
    try{if(native&&navigator.share)await navigator.share({text:message});else{await navigator.clipboard.writeText(message);tell(t('Copied','কপি হয়েছে'))}}catch{tell(t('Select the card text to copy it.','কার্ডের লেখা বেছে কপি করুন।'))}
  }
  const missing = t("Not listed", "তথ্য নেই");
  function summary(s: Result["real"]) {
    const v = s.stats;
    return (
      <div className="rc-summary">
        <div className="rc-meta">
          <b>{t("Citizen reports", "নাগরিকের তথ্য")}</b>{" "}
          {num(s.n)} {t("reports", "জনের তথ্য")} ·{" "}
          {s.all ? t("All time", "সব সময়") : t("Last 90 days", "গত ৯০ দিন")}
        </div>
        <div className="rc-grid">
          <div>
            {t("Official fee", "সরকারি ফি")}
            <strong>
              {official}
            </strong>
            {t("Official time", "সরকারি সময়")}
            <strong>
              {duration}
            </strong>
          </div>
          <div>
            {t("Paid · median", "দিয়েছেন · মধ্যক")}
            <strong>{v ? money(v.amount.median) : "—"}</strong>
            {t("Time · median", "সময় · মধ্যক")}
            <strong>{v ? num(v.days.median) + t(" days", " দিন") : "—"}</strong>
          </div>
        </div>
        {v ? (
          <>
            {v.common.length > 0 && (
              <p>
                <b>{t("Common documents", "যেসব কাগজ লেগেছে")}</b> ·{" "}
                {v.common.map((d) => (docs[d]??checklist[Number(d)])).filter(Boolean).join(" · ")}
              </p>
            )}
            <p>
              {t("Typical range (middle 50%)", "সাধারণ পরিসর (মাঝের ৫০%)")} ·{" "}
              {money(v.amount.low)}–{money(v.amount.high)} · {num(v.days.low)}–
              {num(v.days.high)} {t("days", "দিন")}
            </p>
            {v.count > 0 && (
              <p className="rc-alert">
                <TriangleAlert size={17} aria-hidden /> {num(v.count)}{" "}
                {t(
                  "unusual payments reported · highest",
                  "জনের দেওয়া অর্থ অস্বাভাবিক · সর্বোচ্চ",
                )}{" "}
                {money(v.max)}
              </p>
            )}
          </>
        ) : (
          <p>
            {t(
              "Too few reports for this area. Share your experience.",
              "এই এলাকার জন্য এখনো যথেষ্ট তথ্য নেই। আপনার অভিজ্ঞতা জানান।",
            )}
          </p>
        )}
      </div>
    );
  }
  const figures = <><h3 className="rc-figures">{t("Citizen experiences","মানুষের অভিজ্ঞতা")} - {location} ({num(real.n)})</h3>
    {!real.stats && <p>{t("Official fee","সরকারি ফি")} · <strong>{official}</strong></p>}
    {service==='e-mutation-application'&&<small>{t('Tk 70 at application and Tk 1,100 after approval.','আবেদনে ৳৭০ এবং অনুমোদনের পর ৳১,১০০।')}</small>}
    {!real.stats && <p className="notice"><strong>{t("Not enough real reports yet. At least five approved reports are needed.","পর্যাপ্ত আসল তথ্য নেই। অন্তত ৫টি অনুমোদিত প্রতিবেদন প্রয়োজন।")}</strong></p>}
    {real.stats && summary(real)}
    </>;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || done || preview) return;
    const f = new FormData(e.currentTarget),
      issues: Record<string, string> = {};
    for (const field of ["amount", "days"]) {
      f.set(field, latinDigits(String(f.get(field) ?? "").trim()));
      const limit = field === "days" ? 3650 : 1000000;
      if (!/^\d+$/.test(String(f.get(field))) || Number(f.get(field)) > limit)
        issues[field] =
          t(
            "Enter a whole number from 0 to ",
            "০ থেকে এই সীমার মধ্যে পূর্ণসংখ্যা দিন — ",
          ) + num(limit);
    }
    const other = String(f.get("other") || "").trim();
    if (!/^[\p{L}\p{M} .()/-]*$/u.test(other))
      issues.other = t(
        "Use letters only, without personal details.",
        "শুধু অক্ষরে লিখুন, ব্যক্তিগত তথ্য দেবেন না।",
      );
    const month = String(f.get("month") || "");
    if (month > monthNow() || !/^20\d\d-(0[1-9]|1[012])$/.test(month))
      issues.month = t(
        "Choose a valid month up to this month.",
        "চলতি মাস বা আগের কোনো মাস দিন।",
      );
    const consent=f.has('consent'),office=f.get('office'),story=String(f.get('story')||'').trim();
    const inputs=costLabels.map((_,i)=>latinDigits(String(f.get('cost'+i)||'').trim()));
    const cost=inputs.some(Boolean)?inputs.map(Number):undefined;
    if(!consent)issues.consent=t('Confirm before submitting.','জমা দেওয়ার আগে সম্মতি দিন।');
    if(!office)issues.office=t('Select an office type.','অফিসের ধরন বাছুন।');
    if(!/^[\p{L}\p{M} .,!?।’'-]*$/u.test(story))issues.story=t('Use words only. Omit all identifiers.','শুধু কথায় লিখুন। পরিচয় বা নম্বর দেবেন না।');
    if(cost&&(inputs.some(x=>!/^[0-9]*$/.test(x))||cost.reduce((a,b)=>a+b,0)!==Number(f.get('amount'))))issues.cost=t('Enter whole amounts that add up to the total.','পূর্ণ টাকায় লিখুন। যোগফল মোট খরচের সমান হতে হবে।');
    validate(issues);
    if (Object.keys(issues).length) return;
    wait(true);
    try {
      const response = await fetch("/api/reality", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service,
          area,
          amount: Number(f.get("amount")),
          days: Number(f.get("days")),
          documents: f.getAll("doc"),
          outcome: f.get("outcome"),
          month,
          other,office,story,cost,consent,
        }),
      });
      if (!response.ok) throw Error();
      try {
        sessionStorage.setItem(key, "1");
      } catch {}
      thank(true);
      toggle(false);
      show(undefined);
      reload(retry + 1);
    } catch {
      validate({
        save: t("Could not save. Try again.", "সংরক্ষণ হয়নি। আবার চেষ্টা করুন।"),
      });
    } finally {
      wait(false);
    }
  }
  return (
    <>
      {demoMode&&rows.length>0&&<p className="persona-chip">{t('Demo dataset · Real reports: ','ডেমো তথ্য · আসল প্রতিবেদন ')}{num(real.n)}</p>}
      {figures}

      <details>
        <summary>
          {t("How are these figures calculated?", "এই হিসাব কীভাবে করা হয়?")}
        </summary>
        <p>
          {t(
            "The median is the middle value after sorting. We combine visits in this area, including unfinished work. We use the last 90 days, then all time if needed. Five approved reports are required. Demo ranges show the minimum and maximum. Pending, held and fictional reports never enter the real median.",
            "ছোট থেকে বড় সাজালে মাঝখানের মানটি মধ্যক। জোড় সংখ্যায় মাঝের দুটির গড় নেওয়া হয়। একই এলাকার চলমান ও অসম্পূর্ণ কাজও হিসাবে আছে। গত ৯০ দিনে ৫টি অনুমোদিত প্রতিবেদন না থাকলে সব সময়ের তথ্য দেখা হয়। তাতেও ৫টি না হলে মধ্যক দেখানো হয় না। নমুনার সীমা সর্বনিম্ন থেকে সর্বোচ্চ। অপেক্ষমাণ, স্থগিত ও কাল্পনিক তথ্য আসল হিসাবে আসে না।",
          )}
        </p>
      </details>
      {info.url && (
        <a
          className="rc-source"
          href={info.url}
          target="_blank"
          rel="noreferrer"
        >
          {t("Check official source", "সরকারি উৎস দেখুন")} ↗
        </a>
      )}
      {success}
      <div className="rc-actions">
        {(!done||preview) && (
          <button
            className="button dark"
            aria-expanded={open}
            onClick={() => {toggle(!open);if(!open)requestAnimationFrame(()=>document.querySelector(".rc form")?.scrollIntoView?.({block:"start"}))}}
          >
            {open
              ? t("Close form", "ফর্ম বন্ধ করুন")
              : t(
                  "Report my experience - 30 seconds",
                  "আমার অভিজ্ঞতা জানান - ৩০ সেকেন্ড",
                )}
          </button>
        )}
        <button className="button outline" onClick={() => {setCard(!card);if(!card)requestAnimationFrame(()=>document.querySelector(".rc-card")?.scrollIntoView?.({block:"start"}))}}>
          <Printer size={17} />
          {t("Janun Card · QR & share", "জানুন কার্ড · কিউআর ও শেয়ার")}
        </button>
      </div>
      {card&&<section className="rc-card" onCopy={e=>{if(demoLine){e.preventDefault();e.clipboardData.setData('text/plain',message)}}}>
        <h3>{t('Janun Card','জানুন কার্ড')}</h3><QRCodeSVG value={exact.href} size={145} marginSize={4}/>
        <p style={{whiteSpace:'pre-line'}}>{message}</p>
        <div className="rc-actions"><button className="button dark" onClick={()=>window.print()}>{t('Print or save PDF','প্রিন্ট বা পিডিএফ')}</button>
        <button className="button outline" onClick={()=>share(false)}>{t('Copy card','কার্ড কপি')}</button><button className="button outline" onClick={()=>share(true)}>{t('Share','শেয়ার')}</button></div><p role="status">{notice}</p></section>}
      {open && (!done||preview) && (
        <form noValidate onSubmit={submit} onCopy={e=>{if(preview){e.preventDefault();e.clipboardData.setData('text/plain',header+'\n'+window.getSelection())}}}>
          {!preview&&<strong>{t('Real report · submit only your own visit','আসল প্রতিবেদন · শুধু নিজের অভিজ্ঞতা দিন')}</strong>}
          {preview&&<strong>{t('Demo preview · Nothing is sent','ডেমো ফর্ম · কিছু পাঠানো হবে না')}</strong>}
          <h3>
            {t("Your visit", "আপনার অভিজ্ঞতা")} · {location}
          </h3>
          <p>
            {t(
              "Change the office area above if needed.",
              "প্রয়োজনে উপরে অফিসের এলাকা বদলান।",
            )}
          </p>
          <label>{t('Office type','অফিসের ধরন')}<select name="office" defaultValue={preview?rows[0].office:''} required><option value="">{t('Select','বাছুন')}</option>{Object.entries(offices).map(([id,v])=><option key={id} value={id}>{v[bn?0:1]}</option>)}</select><span role="alert">{errors.office}</span></label>
          {["amount", "days"].map((f, i) => (
            <label key={f}>
              {i
                ? t("Days taken", "কত দিন লেগেছে?")
                : t("Total paid (Tk)", "মোট কত টাকা দিয়েছেন?")}
              <input
                name={f} defaultValue={preview?(f==='amount'?rows[0].amount:rows[0].days):''}
                type="text"
                required
                inputMode="numeric"
                aria-invalid={!!errors[f]}
              />
              {errors[f] && <span role="alert">{errors[f]}</span>}
            </label>
          ))}
          <fieldset><legend>{t('Cost breakdown in taka (optional)','খরচের হিসাব টাকায় (ঐচ্ছিক)')}</legend>{costLabels.map((label,j)=><label key={j}>{label[bn?0:1]}<input name={'cost'+j} inputMode="numeric" defaultValue={preview?rows[0].cost[j]:''}/></label>)}<span role="alert">{errors.cost}</span></fieldset>
          <label>{t('What happened? No names, addresses or numbers (optional)','কী ঘটেছিল? নাম, ঠিকানা বা নম্বর দেবেন না (ঐচ্ছিক)')}<textarea key={preview?String(bn):'real'} name="story" maxLength={240} rows={3} defaultValue={preview?rows[0].story[bn?0:1]:''}/><span role="alert">{errors.story}</span></label>
          <fieldset>
            <legend>{t("Documents requested", "কোন কোন কাগজ লেগেছে?")}</legend>
            {Object.entries(docs).map(([id, label]) => (
              <label className="rc-check" key={id}>
                <input
                  type="checkbox"
                  name="doc" defaultChecked={preview&&rows[0].documents.includes(id)}
                  value={id}
                  onChange={
                    id === "other" ? (e) => expand(e.target.checked) : undefined
                  }
                />
                {label}
              </label>
            ))}
          </fieldset>
          {more && (
            <label>
              {t("Document type only (optional)", "শুধু কাগজের ধরন (ঐচ্ছিক)")}
              <input name="other" maxLength={50} />
              <span role="alert">{errors.other}</span>
            </label>
          )}
          <label>
            {t("Completed?", "কাজটি কি সম্পন্ন হয়েছে?")}
            <select name="outcome" defaultValue={!preview?"completed":rows[0].outcome==="no"?"incomplete":rows[0].outcome==="ongoing"?"in-progress":"completed"}>
              <option value="completed">{t("Yes", "হ্যাঁ")}</option>
              <option value="incomplete">{t("No", "না")}</option>
              <option value="in-progress">
                {t("In progress", "এখনো চলছে")}
              </option>
            </select>
          </label>
          <label>
            {t("Visit month (required)", "কোন মাসে? (আবশ্যক)")}
            <input
              type="month"
              name="month"
              required defaultValue={preview?rows[0].month:""}
              max={monthNow()}
            />
            <span role="alert">{errors.month}</span>
          </label>
          <p>
            {t(
              "Do not enter personal details. Reviewers can read reports. Reports are reviewed before inclusion. Only summaries are public.",
              "নাম, এনআইডি নম্বর বা ফোন নম্বর লিখবেন না। পর্যালোচক প্রতিবেদন দেখতে পারেন। অনুমোদনের পর সবাই শুধু সারাংশ দেখবেন।",
            )}
          </p>
          <label className="rc-check"><input type="checkbox" name="consent" required disabled={preview}/>{t('This is my visit. I included no personal details and agree to review and anonymous statistics.','এটি আমার অভিজ্ঞতা। ব্যক্তিগত তথ্য দিইনি। পর্যালোচনা ও নামবিহীন পরিসংখ্যানে সম্মতি দিচ্ছি।')}</label><span role="alert">{errors.consent}</span>
          <span role="alert">{errors.save}</span>
          <button className="button dark" disabled={busy||preview}>
            {busy
              ? t("Saving…", "যোগ হচ্ছে…")
              : t("Submit report", "তথ্য জমা দিন")}
          </button>
        </form>
      )}
      <RealityExamples service={service} area={area} bn={bn}/>
      {card&&createPortal(
        <article className="rc-print">
          <QRCodeSVG
            value={exact.href}
            size={115}
            marginSize={4}
          />
          <h1>{t("Janun Card","জানুন কার্ড")}</h1>{demoLine&&<strong style={{whiteSpace:'pre-line'}}>{demoLine}</strong>}<p>{duration}</p><p>{info.url}</p>
          <h2>{name}</h2>
          <p>
            {title !== name && title + " · "}
            {location} · {new Date().toLocaleDateString(bn ? "bn-BD" : "en-GB")}
          </p>
          {figures}
          <h3>{t("Official checklist", "সরকারি নথির তালিকা")}</h3>
          {info.docs.length
            ? checklist.map((d, i) => <p key={i}>□ {d}</p>)
            : missing}
          <hr />
          {t("Check official information before visiting.","যাওয়ার আগে সরকারি তথ্য মিলিয়ে নিন।")}
        </article>,
        document.body,
      )}
    </>
  );
}
