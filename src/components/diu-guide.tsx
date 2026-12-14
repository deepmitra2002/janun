import {links,checked} from '@/lib/diu';
import {displayDate} from './common';
export function UniversityInfo({bn}:{bn:boolean}){
 const t=(b:string,e:string)=>bn?b:e;
 return <section className="panel uni-info">
 <p>{t('ড্যাফোডিল স্মার্ট সিটি, বিরুলিয়া, সাভার, ঢাকা','Daffodil Smart City, Birulia, Savar, Dhaka')}</p>
 <a href="tel:09617901212">{t('০৯৬১৭৯০১২১২','09617901212')}</a> · <a href="mailto:admission@daffodilvarsity.edu.bd">admission@daffodilvarsity.edu.bd</a>
 <h3>{t('প্রোগ্রাম ও সময়সীমা','Programmes and deadlines')}</h3>
 <p>{t('স্নাতক ও স্নাতকোত্তরের প্রোগ্রাম তালিকা থেকে বিভাগ বাছুন। ফি ও আবেদনের তারিখ চলতি সেমিস্টারের বিজ্ঞপ্তিতে মিলিয়ে নিন।','Choose an undergraduate or graduate programme. Confirm fees and dates for the current intake.')}</p>
 <div className="jr-links">{links.map(([b,e,url],i)=><a key={url} className={i===1?'button dark':'text-link'} target="_blank" rel="noreferrer" href={url}>{t(b,e)} ↗</a>)}</div>
 <h3>{t('পুরোনো বিজ্ঞপ্তি · স্প্রিং ২০২৬','Historical intake · Spring 2026')}</h3><a className="text-link" href="https://daffodilvarsity.edu.bd/admission">{bn?'বর্তমান ভর্তির শর্ত দেখুন':'Check current DIU requirements'} ↗</a>
 <p>{t('নিচের নথি ও সুবিধার তথ্য আগের সেমিস্টারের। বর্তমান ভর্তি বা ছাড়ের নিশ্চয়তা নয়।','The checklist and benefits below reflect a previous intake. Reconfirm all terms with DIU.')}</p>
 <details><summary>{t('বৃত্তি ও ছাড়','Scholarships and waivers')}</summary>
 <p>{t('তখন সর্বোচ্চ ১০০% এবং সেমিস্টারের ফল অনুযায়ী ১০% থেকে ৫০% ছাড়ের কথা ছিল। বিশেষ শ্রেণিতে মুক্তিযোদ্ধা, খেলোয়াড়, ভাইবোন, স্বামী বা স্ত্রী, ক্ষুদ্র নৃগোষ্ঠী, প্রতিবন্ধী, প্রাক্তন শিক্ষার্থীর প্রথম স্তরের রক্তের আত্মীয় ও আর্থিক প্রয়োজন উল্লেখ ছিল। বর্তমান ফল ও নথির শর্ত ক্যালকুলেটর ও ভর্তি অফিসে যাচাই করুন।','DIU previously described waivers up to 100% and semester-result waivers of 10% to 50%. Categories included freedom fighters, athletes, siblings, spouses, ethnic minorities, people with disabilities, first-degree relatives of alumni and financial need. Check current grade and documentation conditions with DIU.')}</p></details>
 <details><summary>{t('ডিআইইউর উল্লেখ করা সুবিধা','Facilities described by DIU')}</summary><p>{t('স্নাতকে ল্যাপটপ, শিক্ষার্থী ও অভিভাবকের জীবনবিমা, হল, পরিবহন, ক্যাম্পাসে নিয়োগ, ই-লাইব্রেরি, উদ্ভাবন ল্যাব, শিল্পপ্রতিষ্ঠান ভ্রমণ, ক্লাব ও খেলাধুলা।','Undergraduate laptop scheme, life insurance for students and guardians, housing, transport, on-campus recruitment, digital library, innovation lab, industry visits, clubs and sports.')}</p></details>
 <p><a href="/contact">{t('ভুল তথ্য জানান','Report incorrect information')} →</a></p><small>{t('বিশ্ববিদ্যালয়ের নিজস্ব উৎস · শেষ যাচাই','University sources · Last checked')} {displayDate(checked,bn)}</small></section>
}
