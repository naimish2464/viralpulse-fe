import type { Article } from '../types/article';
import type { ArticleDetailDto } from './trendEngineApi';
import { authorForArticle } from './authorForArticle';

function estimateReadTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 220) || 1);
  return `${mins} min read`;
}

function pickImage(heroFromApi?: string | null, seo: Record<string, unknown> | null): string {
  if (heroFromApi && heroFromApi.trim()) return heroFromApi.trim();
  if (seo) {
    const og =
      (typeof seo['og_image'] === 'string' && seo['og_image']) ||
      (typeof seo['image'] === 'string' && seo['image']) ||
      (seo['extras'] &&
        typeof seo['extras'] === 'object' &&
        seo['extras'] !== null &&
        typeof (seo['extras'] as Record<string, unknown>)['og_image'] === 'string' &&
        String((seo['extras'] as Record<string, unknown>)['og_image']));
    if (og) return og;
  }
  return '';
}

function formatCategoryLabel(raw: string): string {
  const t = raw.trim();
  if (!t) return 'General';
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function parseDate(publishedRaw: string | null): string {
  if (!publishedRaw) return new Date().toISOString().slice(0, 10);
  const d = new Date(publishedRaw);
  if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return new Date().toISOString().slice(0, 10);
}

export function mapArticleDetailToArticle(d: ArticleDetailDto): Article {
  const enr = d.enrichment;
  const seo = d.seo;
  const meta =
    seo && typeof seo['meta_description'] === 'string' ? String(seo['meta_description']) : '';
  const description = (enr?.summary || meta || d.extractive_summary || d.title).trim();
  const bodySample = (d.body || description).trim();
  return {
    id: String(d.id),
    title: d.title,
    description,
    image: pickImage(d.hero_image_url, seo),
    category: formatCategoryLabel(d.category || 'general'),
    author: authorForArticle(d.id, d.authors),
    date: parseDate(d.published_raw),
    readTime:
      typeof d.read_time_minutes === 'number' && d.read_time_minutes > 0
        ? `${d.read_time_minutes} min read`
        : estimateReadTime(bodySample),
    tags:
      enr?.main_topic || (seo && Array.isArray(seo['keywords']) && (seo['keywords'] as string[]).length)
        ? [
            ...(enr?.main_topic ? [enr.main_topic] : []),
            ...((seo && Array.isArray(seo['keywords']) ? seo['keywords'] : []) as string[]).filter(
              (x) => typeof x === 'string',
            ),
          ].slice(0, 10)
        : [formatCategoryLabel(d.category || 'general')],
    isFeatured: false,
    isTrending: true,
  };
}

export type PageSeoModel = {
  title: string;
  description: string;
  keywords: string[];
  canonicalUrl: string;
  ogImage?: string;
};

export function buildSeoModel(d: ArticleDetailDto, fallbackTitle: string): PageSeoModel {
  const seo = d.seo;
  const optimized =
    seo && typeof seo['optimized_title'] === 'string' && seo['optimized_title'].trim()
      ? String(seo['optimized_title']).trim()
      : fallbackTitle;
  const description =
    (seo && typeof seo['meta_description'] === 'string' && seo['meta_description'].trim()
      ? String(seo['meta_description']).trim()
      : '') ||
    (d.enrichment?.summary || '').trim() ||
    d.extractive_summary?.trim() ||
    fallbackTitle;
  const keywords =
    seo && Array.isArray(seo['keywords'])
      ? (seo['keywords'] as unknown[]).filter((k): k is string => typeof k === 'string')
      : [];
  let ogImage: string | undefined;
  if (seo) {
    const og =
      (typeof seo['og_image'] === 'string' && seo['og_image']) ||
      (seo['extras'] &&
        typeof seo['extras'] === 'object' &&
        seo['extras'] !== null &&
        typeof (seo['extras'] as Record<string, unknown>)['og_image'] === 'string' &&
        String((seo['extras'] as Record<string, unknown>)['og_image']));
    if (og) ogImage = og;
  }
  if (!ogImage && d.hero_image_url) ogImage = d.hero_image_url;
  return {
    title: optimized,
    description,
    keywords,
    canonicalUrl: d.url,
    ogImage,
  };
}
