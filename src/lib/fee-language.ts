export const feeIntent=(q:string)=>/(?:^|\s)ফি|টাকা|খরচ|মূল্য|কত লাগে|\b(fees?|costs?|price|how much|koto taka|fee koto|koto tk|dam koto|total koto|khoroch|khoroc|taka|charge|koto lagbe)\b/i.test(q);
export function feeLanguage(q:string,choice:string){
 if(choice!=='auto')return choice;
 if(/[ঀ-৿]/.test(q))return 'bn';
 return /\b(koto|korte|lagbe|joruri|jorury|khoroch|bochor|pata|pete|asol|lage|dam)\b/i.test(q)?'banglish':'en';
}
