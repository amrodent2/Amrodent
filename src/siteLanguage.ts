import {createContext, useContext} from 'react';
import {PAGE_BY_SLUG} from './data/allPages';
import type {SitePage} from './data/types';
import {englishPath} from './data/languages';

function enLink(path:string):string {
  if (!path.startsWith('/') || path.startsWith('//') || /^\/(en|api|crm-full|crm-v2|media|assets)(?:[/?#]|$)/.test(path)) return path;
  return /^\/[?#]/.test(path) ? '/en'+path.slice(1) : englishPath(path);
}

export function siteLanguage(englishPages?:Record<string,SitePage>) {
  const en=!!englishPages;
  return {
    en, pages:englishPages || PAGE_BY_SLUG,
    t: (he:string, english:string) => en ? english : he,
    href: en ? enLink : (path:string) => path
  };
}
export const SiteLanguageContext=createContext(siteLanguage());
export function useSiteLanguage(){ return useContext(SiteLanguageContext); }
