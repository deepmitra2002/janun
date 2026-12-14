import {env} from 'cloudflare:workers';
import {generationStatus} from '@/server/generation';
export const dynamic='force-dynamic';
export async function GET(){const {configured,provider}=generationStatus(env);return Response.json({configured,provider},{headers:{'Cache-Control':'no-store'}})}
