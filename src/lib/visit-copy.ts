const names:Record<string,string[]>={
 'team-nafiew-janun-pass-001':[
 'Printed application summary and online form with barcode.',
 'Original identity document. Under 18, English online birth certificate. Ages 18 to 20, NID or birth certificate. Over 20 in Bangladesh, NID. Check birth certificate rules for applicants abroad.',
 'Payment receipt.','Marriage certificate if adding a spouse’s name.'],
 'e-mutation-application':['Applicant photograph and signature, and representative’s if applicable.','Applicable NID, passport or birth registration.','RJSC registration for an organisation.','Inheritance certificate if applicable.','Latest land development tax receipt and deed supporting the claim.'],
 'team-deep-hsf-001':['Birth registration or national identity number.']
};
export function englishDocument(slug:string,index:number,text:string){
 return /[ঀ-৿]/.test(text)?names[slug]?.[index]||text:text
}
export const visitTimes:Record<string,string>={
 'team-nafiew-janun-pass-001':'In Bangladesh after biometrics, regular 15 working days, express 7 and super express 2.',
 'team-sami-janun-cr-002':'For requests within 90 days of issue, the registrar has 30 working days to decide. Check later requests with the registrar.',
 'team-sami-janun-id-002':'Timing depends on the field and checks required. Confirm with the election office.',
 'team-deep-hsf-001':'No fixed national processing period. Selection and available allocations apply.',
 'e-mutation-application':'28 working days in the published process. Confirm locally.'
};
