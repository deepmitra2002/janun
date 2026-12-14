import {forCell} from '../lib/report-examples';
export function examples(service:string,fee:number|null,area:string,enabled=false){
 return enabled&&fee!==null?forCell(service,area):[];
}
