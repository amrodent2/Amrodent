import {SITE_CONFIG} from '../config/siteConfig';

export function englishPath(slug: string) {
  return slug === '/' ? '/en' : '/en' + slug;
}

// Never infer a visitor's language from their location or overwrite their choice.
export function languageUrls(slug: string) {
  const base = SITE_CONFIG.siteUrl;
  return {he: base + slug, en: base + englishPath(slug), 'x-default': base + slug};
}
