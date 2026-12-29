import { useEffect } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

interface SeoHeadProps {
  title: string;
  description: string;
  path?: string;
}

export function SeoHead({ title, description, path = '' }: SeoHeadProps) {
  useEffect(() => {
    const fullTitle = title.includes(SITE_CONFIG.shortName)
      ? title
      : `${title} | ${SITE_CONFIG.companyName}`;
    document.title = fullTitle;

    const updateMeta = (selector: string, attribute: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attribute, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    updateMeta('meta[name="description"]', 'name', 'description', description);
    updateMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    updateMeta('meta[property="og:description"]', 'property', 'og:description', description);
    updateMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    updateMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    if (typeof window !== 'undefined') {
      const base = import.meta.env.BASE_URL.replace(/\/$/, '');
      const canonicalUrl = path
        ? `${window.location.origin}${base}${path.startsWith('/') ? path : `/${path}`}`
        : `${window.location.origin}${window.location.pathname}`;
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', canonicalUrl);
    }
  }, [title, description, path]);

  return null;
}
