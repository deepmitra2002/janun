'use client';
import {useCallback,useEffect,useState} from 'react';
import {api} from '@/lib/api';
import type {NoticeImpact} from '@/lib/notices';
export function useNoticeImpacts(){const [impacts,setImpacts]=useState<NoticeImpact[]>([]),[status,setStatus]=useState<'loading'|'ready'|'error'>('loading');const refresh=useCallback(async()=>{try{const data=await api<{impacts:NoticeImpact[]}>('/notices/impacts',{cache:'no-store'});setImpacts(data.impacts);setStatus('ready')}catch{setStatus('error')}},[]);useEffect(()=>{void refresh();const focus=()=>{void refresh()};window.addEventListener('focus',focus);return()=>window.removeEventListener('focus',focus)},[refresh]);return {impacts,status,refresh}}
