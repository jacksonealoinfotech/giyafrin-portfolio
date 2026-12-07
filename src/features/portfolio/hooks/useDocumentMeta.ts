import { useEffect } from 'react';

import { site } from '../data/site';

interface DocumentMeta {
  title?: string;
  description?: string;
  image?: string;
}

function setMeta(selector: string, attribute: 'name' | 'property', key: string, value: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', value);
}

/** Updates <title>, description and Open Graph tags for client-side routes. */
export function useDocumentMeta({ title, description, image }: DocumentMeta) {
  useEffect(() => {
    const fullTitle = title ? `${title} — ${site.name}` : `${site.name} — ${site.title}`;
    document.title = fullTitle;
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    if (description) {
      setMeta('meta[name="description"]', 'name', 'description', description);
      setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    }
    if (image) {
      setMeta('meta[property="og:image"]', 'property', 'og:image', new URL(image, window.location.origin).href);
    }
    setMeta('meta[property="og:url"]', 'property', 'og:url', window.location.href);
  }, [title, description, image]);
}
