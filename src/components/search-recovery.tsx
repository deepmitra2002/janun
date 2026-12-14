'use client';
import Link from './native-link';
import {useLanguage} from './shell';
export function SearchRecovery(){const {bn}=useLanguage();return <div className="search-recovery"><p>{bn?'সেবার ছোট নাম দিন—যেমন টিসিবি, কৃষক কার্ড বা passport। এলাকার বাছাই থাকলে সেটিও দেখুন।':'Try a short service name, such as TCB, krishok card or passport. Check any active area/category filter.'}</p><Link href="/cards">{bn?'তিনটি কার্ডের গাইড দেখুন':'Browse the three card guides'}</Link><Link href="/services?q=passport">{bn?'পাসপোর্টের তথ্য খুঁজুন':'Find passport information'}</Link></div>}
