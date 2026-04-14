import type { Article } from '../types/article';
import type { ArticleRelatedHit, ArticleSearchHit } from './trendEngineApi';
import { authorForArticle } from './authorForArticle';

function formatCategoryLabel(raw: string): string {
  const t = raw.trim();
  if (!t) return 'General';
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function parseDate(publishedRaw: string | null | undefined): string {
  if (!publishedRaw) return new Date().toISOString().slice(0, 10);
  const d = new Date(publishedRaw);
  if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return new Date().toISOString().slice(0, 10);
}

export function mapSearchHitToArticle(h: ArticleSearchHit): Article {
  const mins = h.read_time_minutes > 0 ? h.read_time_minutes : 1;
  return {
    id: String(h.id),
    title: h.title,
    description: h.title,
    image: (h.hero_image_url || '').trim(),
    category: formatCategoryLabel(h.category || 'general'),
    author: authorForArticle(h.id, []),
    date: parseDate(h.published_raw),
    readTime: `${mins} min read`,
    tags: [formatCategoryLabel(h.category || 'general')],
    isFeatured: false,
    isTrending: false,
  };
}

export function mapRelatedHitToArticle(h: ArticleRelatedHit): Article {
  const a = mapSearchHitToArticle(h);
  return {
    ...a,
    tags: h.category_slug ? [formatCategoryLabel(h.category), h.category_slug] : a.tags,
  };
}
