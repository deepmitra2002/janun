import {renderDatabase} from './postgres';
export const env=new Proxy(process.env,{get(target,key){if(key==='DB')return renderDatabase();return Reflect.get(target,key)}}) as unknown as Cloudflare.Env;
