import type { Article } from '../types/article';
import { authorForArticle } from './authorForArticle';

function pickImage(
  heroFromApi?: string | null,
  seo: Record<string, unknown> | null,
): string {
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

function estimateReadTime(summary: string): string {
  const words = summary.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 220) || 1);
  return `${mins} min read`;
}

function formatCategoryLabel(raw: string): string {
  const t = raw.trim();
  if (!t) return 'General';
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function tagsFromItem(mainTopic: string, seo: Record<string, unknown> | null): string[] {
  const tags: string[] = [];
  if (mainTopic) tags.push(mainTopic);
  const kw = seo && Array.isArray(seo['keywords']) ? (seo['keywords'] as unknown[]) : [];
  for (const k of kw) {
    if (typeof k === 'string' && k.trim()) tags.push(k.trim());
  }
  return tags.slice(0, 8);
}

function parseDate(publishedRaw: string | null | undefined): string {
  if (!publishedRaw) return new Date().toISOString().slice(0, 10);
  const d = new Date(publishedRaw);
  if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return new Date().toISOString().slice(0, 10);
}

export function mapTopViralResultsToArticles(
  results: Array<{
    article_id: number;
    title: string;
    summary: string;
    extractive_summary?: string;
    main_topic: string;
    category: string;
    score: number;
    seo: Record<string, unknown> | null;
    published_raw?: string | null;
    hero_image_url?: string;
    read_time_minutes?: number;
    authors?: string[];
  }>,
  opts?: { trendingCutoff?: number },
): Article[] {
  const cutoff = opts?.trendingCutoff ?? 10;
  return results.map((row, index) => {
    const seo = row.seo;
    const meta =
      seo && typeof seo['meta_description'] === 'string' ? String(seo['meta_description']) : '';
    const description = (
      row.summary ||
      row.extractive_summary ||
      meta ||
      row.title
    ).trim();
    const readTime =
      typeof row.read_time_minutes === 'number' && row.read_time_minutes > 0
        ? `${row.read_time_minutes} min read`
        : estimateReadTime(description);
    return {
      id: String(row.article_id),
      title: row.title,
      description,
      image: pickImage(row.hero_image_url, seo),
      category: formatCategoryLabel(row.category || 'general'),
      author: authorForArticle(row.article_id, row.authors),
      date: parseDate(row.published_raw),
      readTime,
      tags: tagsFromItem(row.main_topic, seo),
      isFeatured: index < 3,
      isTrending: index < cutoff,
    };
  });
}
