export const collectionPath='/services?collection=core-six';
export function wantsJourneys(query:string){
 return /^(?:core[\s-]*(?:six|6|৬)|featured journeys|কোর[ -]?(?:সিক্স|৬)|প্রধান (?:ছয়|ছয়|৬) সেবা|বাছাই করা ছয় সেবা)$/iu.test(query.trim().normalize('NFC').replace(/\s+/g,' '));
}
