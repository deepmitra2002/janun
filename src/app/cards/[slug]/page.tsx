import {notFound} from 'next/navigation';
import {CardGuidePage} from '@/components/card-guides';
import {cardGuides,findCardGuide} from '@/lib/card-guides';
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const guide=findCardGuide(slug);if(!guide)notFound();return <CardGuidePage guide={guide}/>}
export function generateStaticParams(){return cardGuides.map(g=>({slug:g.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const g=findCardGuide(slug);return {title:g?g.name.bn+' · '+g.name.en:'Guide not found',description:g?.summary.en}}
