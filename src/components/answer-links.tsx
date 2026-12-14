'use client';
import Link from './native-link';
import {useLanguage} from './shell';
import {validAnswerServices} from '@/lib/answer-navigation';
import type {Answer} from '@/lib/api';
export function AnswerLinks({response}:{response:Answer}){const {bn}=useLanguage(),t=(en:string,b:string)=>bn?b:en;const services=validAnswerServices(response);return services.length?<nav className="answer-destinations" aria-label={t('Continue with this service','এই সেবার পরের ধাপ')}>{services.map(s=><div key={s.slug}><strong>{bn?s.name_bn:s.name_en}</strong><div className="guide-actions"><Link className="button outline small" href={s.guide_url}>{t('Open this guide','এই গাইড খুলুন')}</Link><Link className="button dark small" href={s.preparation_url}>{t('Prepare for this service','এই সেবার প্রস্তুতি')}</Link></div></div>)}</nav>:<div className="answer-next"><Link className="button outline small" href="/services">{t('Find a service','সেবা খুঁজুন')}</Link><Link className="button dark small" href="/cards">{t('Card programme guides','কার্ডের গাইড')}</Link></div>}
