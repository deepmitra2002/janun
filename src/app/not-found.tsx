'use client';
import Link from '@/components/native-link';
import {MobileHeaderArtwork} from '@/components/mobile-header-artwork';
import {useLanguage} from '@/components/shell';
export default function NotFound(){const {bn}=useLanguage();return <div className="wrap page empty mobile-not-found"><MobileHeaderArtwork/><span className="eyebrow">404</span><h1>{bn?'পৃষ্ঠা পাওয়া যায়নি।':'Let’s find your way back.'}</h1><p>{bn?'এই ঠিকানায় কোনো পৃষ্ঠা নেই।':'This page isn’t here.'}</p><form action="/services" className="hero-search"><input aria-label={bn?'সেবা':'Service'} name="q" type="search" required/><button className="button dark">{bn?'খুঁজুন':'Search'}</button></form><p><Link href="/services/team-sami-janun-cr-002">{bn?'জন্ম সনদ':'Birth certificate'}</Link> · <Link href="/services/team-nafiew-janun-pass-001">{bn?'পাসপোর্ট':'Passport'}</Link></p><Link href="/" className="button dark">{bn?'জানুনে ফিরুন':'Back to Janun'} →</Link></div>}
