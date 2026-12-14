'use client';
import {createContext,useContext} from 'react';
export const Language=createContext<{bn:boolean;setBn:(v:boolean)=>void}>({bn:false,setBn:()=>{}});
export const useLanguage=()=>useContext(Language);
