import type { PageSeoModel } from './mapArticleDetail';

const MARK = 'data-trend-engine-seo';

function setMarkedMeta(attr: 'name' | 'property', key: string, content: string) {
  const sel = `meta[${attr}="${CSS.escape(key)}"][${MARK}="1"]`;
  let el = document.querySelector(sel) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    el.setAttribute(MARK, '1');
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setMarkedCanonical(href: string) {
  const sel = `link[rel="canonical"][${MARK}="1"]`;
  let el = document.querySelector(sel) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    el.setAttribute(MARK, '1');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/** Applies SEO tags for the current document; returns a cleanup that restores prior title and removes injected nodes. */
export function applyDocumentSeo(seo: PageSeoModel): () => void {
  const prevTitle = document.title;
  document.title = seo.title;

  if (seo.description) setMarkedMeta('name', 'description', seo.description);
  if (seo.keywords.length) setMarkedMeta('name', 'keywords', seo.keywords.join(', '));

  setMarkedMeta('property', 'og:title', seo.title);
  if (seo.description) setMarkedMeta('property', 'og:description', seo.description);
  if (seo.canonicalUrl) setMarkedMeta('property', 'og:url', seo.canonicalUrl);
  if (seo.ogImage) setMarkedMeta('property', 'og:image', seo.ogImage);

  if (seo.canonicalUrl) setMarkedCanonical(seo.canonicalUrl);

  return () => {
    document.title = prevTitle;
    document.querySelectorAll(`[${MARK}="1"]`).forEach((n) => n.remove());
  };
}
