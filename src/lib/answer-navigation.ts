import type {Answer,Source} from './api';
import type {DemoData} from './demo';
import {ranked} from './demo';
import {findCardGuide} from './card-guides';
import {namedCardSlug} from './service-search';
import {cardQuestionIntent} from './card-answer';
import {serviceEvidence} from './evidence';
export type AnswerService={slug:string;name_bn:string;name_en:string;guide_url:string;preparation_url:string};
export function answerServices(data:DemoData,question:string,sources:Source[]):AnswerService[]{
 const urls=new Set(sources.map(s=>s.url));const named=namedCardSlug(question);const specific=named&&cardQuestionIntent(question)!=='interaction';
 return ranked(data,question).filter(s=>!specific||s.slug===named).filter(s=>s.sources.some(source=>urls.has(source.url))||!!serviceEvidence(s.slug)&&sources.some(source=>source.url.includes('epassport.gov.bd'))).slice(0,3).map(s=>({slug:s.slug,name_bn:s.name_bn,name_en:s.name_en,guide_url:findCardGuide(s.slug)?'/cards/'+s.slug:'/services/'+s.slug,preparation_url:findCardGuide(s.slug)?'/cards/'+s.slug+'#preparation':serviceEvidence(s.slug)?'/prepare':'/workspace?service='+encodeURIComponent(s.slug)}));
}
// Only allow known internal destinations when rendering server-provided navigation.
export function validAnswerServices(answer:Answer):AnswerService[]{return (Array.isArray(answer.related_services)?answer.related_services:[]).filter(s=>s&&typeof s.slug==='string'&&typeof s.name_bn==='string'&&typeof s.name_en==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.slug)&&((s.guide_url==='/services/'+s.slug)||(s.guide_url==='/cards/'+s.slug&&!!findCardGuide(s.slug)))&&(s.preparation_url==='/prepare'||s.preparation_url==='/workspace?service='+encodeURIComponent(s.slug)||s.preparation_url==='/cards/'+s.slug+'#preparation'));}
