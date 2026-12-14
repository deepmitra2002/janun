import {env} from 'cloudflare:workers';
import {catalogue} from '@/server/catalogue';
import {generationRoute} from '@/server/generation';
export async function POST(request:Request){return generationRoute(request,env,await catalogue())}
