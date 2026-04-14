import { getApiBaseUrl } from './apiBase';
import type { Article } from '../types/article';
import { mapTopViralResultsToArticles } from './mapTopViralToArticle';

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type TopViralItem = {
  article_id: number;
  slug: string;
  title: string;
  url: string;
  domain: string;
  category: string;
  score: number;
  run_id: number;
  summary: string;
  extractive_summary: string;
  main_topic: string;
  authors: string[];
  image_urls: string[];
  hero_image_url: string;
  read_time_minutes: number;
  seo: Record<string, unknown> | null;
  published_raw?: string | null;
};

export type ArticleEnrichmentDto = {
  summary: string;
  main_topic: string;
  why_trending: string;
  why_people_care: string;
  who_should_care: string;
  content_angle_ideas: string[];
} | null;

export type ArticleSearchHit = {
  id: number;
  slug: string;
  title: string;
  url: string;
  domain: string;
  category: string;
  published_raw: string | null;
  hero_image_url: string;
  read_time_minutes: number;
};

export type CategoryMeta = {
  key: string;
  slug: string;
  label: string;
  rss_key: string | null;
  feed_count: number;
  virtual: boolean;
};

export type ArticleRelatedHit = ArticleSearchHit & {
  score: number | null;
  category_slug: string;
};

export type AdminLeadRow = {
  id: number;
  label: string;
  notes: string;
  created_at: string;
  article_id: number | null;
  article_title: string | null;
  article_url: string | null;
  story_cluster_id: number | null;
};

export type ArticleRunSeoResult = {
  article_id: number;
  run_id: number;
  seo: Record<string, unknown>;
};

export type PipelineRunRow = {
  id: number;
  geo: string;
  lang: string;
  started_at: string;
  finished_at: string | null;
  status: string;
};

export type ArticleDetailDto = {
  id: number;
  slug: string;
  url: string;
  title: string;
  domain: string;
  category: string;
  source_rss: string;
  published_raw: string | null;
  extractive_summary: string;
  authors: string[];
  image_urls: string[];
  hero_image_url: string;
  read_time_minutes: number;
  enrichment: ArticleEnrichmentDto;
  seo: Record<string, unknown> | null;
  body?: string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

function buildUrl(path: string, query?: Record<string, string | number | undefined | null>): string {
  const base = getApiBaseUrl();
  const u = new URL(path.startsWith('/') ? path : `/${path}`, base || window.location.origin);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null || v === '') continue;
      u.searchParams.set(k, String(v));
    }
  }
  return u.toString();
}

async function readJson(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export async function apiGetJson<T>(
  path: string,
  query?: Record<string, string | number | undefined | null>,
  headers?: HeadersInit,
): Promise<T> {
  const url = buildUrl(path, query);
  const res = await fetch(url, {
    headers: { Accept: 'application/json', ...headers },
  });
  const body = await readJson(res);
  if (!res.ok) {
    const detail =
      typeof body === 'object' && body !== null && 'detail' in body
        ? String((body as { detail: unknown }).detail)
        : res.statusText;
    throw new ApiError(detail || `HTTP ${res.status}`, res.status, body);
  }
  return body as T;
}

export async function apiPostJson<T>(
  path: string,
  payload?: Record<string, unknown>,
  query?: Record<string, string | number | undefined | null>,
  headers?: HeadersInit,
): Promise<T> {
  const url = buildUrl(path, query);
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...headers,
    },
    body: payload && Object.keys(payload).length ? JSON.stringify(payload) : '{}',
  });
  const body = await readJson(res);
  if (!res.ok) {
    const detail =
      typeof body === 'object' && body !== null && 'detail' in body
        ? String((body as { detail: unknown }).detail)
        : res.statusText;
    throw new ApiError(detail || `HTTP ${res.status}`, res.status, body);
  }
  return body as T;
}

export async function apiPatchJson<T>(
  path: string,
  payload: Record<string, unknown>,
  query?: Record<string, string | number | undefined | null>,
  headers?: HeadersInit,
): Promise<T> {
  const url = buildUrl(path, query);
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(payload),
  });
  const body = await readJson(res);
  if (!res.ok) {
    const detail =
      typeof body === 'object' && body !== null && 'detail' in body
        ? String((body as { detail: unknown }).detail)
        : res.statusText;
    throw new ApiError(detail || `HTTP ${res.status}`, res.status, body);
  }
  return body as T;
}

export async function apiDelete(
  path: string,
  query?: Record<string, string | number | undefined | null>,
  headers?: HeadersInit,
): Promise<void> {
  const url = buildUrl(path, query);
  const res = await fetch(url, {
    method: 'DELETE',
    headers: { Accept: 'application/json', ...headers },
  });
  const body = await readJson(res);
  if (!res.ok) {
    const detail =
      typeof body === 'object' && body !== null && 'detail' in body
        ? String((body as { detail: unknown }).detail)
        : res.statusText;
    throw new ApiError(detail || `HTTP ${res.status}`, res.status, body);
  }
}

export function fetchTopViralPage(params: {
  page: number;
  pageSize?: number;
  /** Raw RSS category (``iexact``); takes precedence over ``categorySlug``. */
  category?: string;
  /** Navbar route slug (e.g. ``tech`` → backend ``technology``). */
  categorySlug?: string;
  runId?: number;
}): Promise<Paginated<TopViralItem>> {
  const q: Record<string, string | number | undefined> = {
    page: params.page,
    page_size: params.pageSize ?? 20,
  };
  if (params.category) q.category = params.category;
  if (params.categorySlug) q.category_slug = params.categorySlug;
  if (params.runId != null) q.run_id = params.runId;
  return apiGetJson<Paginated<TopViralItem>>('/api/top-viral/', q);
}

export function fetchArticleSearchPage(params: {
  q: string;
  page?: number;
  pageSize?: number;
}): Promise<Paginated<ArticleSearchHit>> {
  const q: Record<string, string | number | undefined> = {
    q: params.q.trim(),
    page: params.page ?? 1,
    page_size: params.pageSize ?? 20,
  };
  return apiGetJson<Paginated<ArticleSearchHit>>('/api/articles/search/', q);
}

export function fetchArticleDetail(articleId: string | number, runId?: number): Promise<ArticleDetailDto> {
  const q: Record<string, number | undefined> = {};
  if (runId != null) q.run_id = runId;
  return apiGetJson<ArticleDetailDto>(`/api/articles/${articleId}/`, q);
}

export function fetchMetaCategories(): Promise<{ categories: CategoryMeta[] }> {
  return apiGetJson<{ categories: CategoryMeta[] }>('/api/meta/categories/');
}

export function fetchArticleRelatedPage(params: {
  articleId: string | number;
  page?: number;
  pageSize?: number;
  runId?: number;
}): Promise<Paginated<ArticleRelatedHit>> {
  const q: Record<string, string | number | undefined> = {
    page: params.page ?? 1,
    page_size: params.pageSize ?? 12,
  };
  if (params.runId != null) q.run_id = params.runId;
  return apiGetJson<Paginated<ArticleRelatedHit>>(`/api/articles/${params.articleId}/related/`, q);
}

/** Admin/staff: pass ``Authorization: Basic …`` or session cookies via ``credentials: 'include'`` in a custom fetch wrapper if needed. */
export function patchArticle(
  articleId: string | number,
  body: Record<string, unknown>,
  opts?: { runId?: number; headers?: HeadersInit },
): Promise<ArticleDetailDto> {
  const q: Record<string, number | undefined> = {};
  if (opts?.runId != null) q.run_id = opts.runId;
  return apiPatchJson<ArticleDetailDto>(`/api/articles/${articleId}/`, body, q, opts?.headers);
}

export function deleteArticle(articleId: string | number, headers?: HeadersInit): Promise<void> {
  return apiDelete(`/api/articles/${articleId}/`, undefined, headers);
}

export function runArticleSeo(
  articleId: string | number,
  opts?: { runId?: number; headers?: HeadersInit },
): Promise<ArticleRunSeoResult> {
  const q: Record<string, number | undefined> = {};
  if (opts?.runId != null) q.run_id = opts.runId;
  return apiPostJson<ArticleRunSeoResult>(`/api/articles/${articleId}/run-seo/`, {}, q, opts?.headers);
}

export function adminGenerateArticles(
  body: {
    limit?: number;
    with_reddit?: boolean;
    skip_ai?: boolean;
    skip_seo?: boolean;
    include_unmatched?: boolean;
  },
  headers?: HeadersInit,
): Promise<{ status: string; task_id: string }> {
  return apiPostJson<{ status: string; task_id: string }>('/api/admin/articles/generate/', body, undefined, headers);
}

export function fetchAdminLeadsPage(
  params: { page?: number; pageSize?: number },
  headers?: HeadersInit,
): Promise<Paginated<AdminLeadRow>> {
  const q: Record<string, string | number | undefined> = {
    page: params.page ?? 1,
    page_size: params.pageSize ?? 50,
  };
  return apiGetJson<Paginated<AdminLeadRow>>('/api/admin/analytics/leads/', q, headers);
}

export function triggerPipelineRun(body: {
  limit?: number;
  with_reddit?: boolean;
  skip_ai?: boolean;
  skip_seo?: boolean;
  include_unmatched?: boolean;
}): Promise<{ status: string; task_id: string }> {
  return apiPostJson('/api/runs/trigger/', body);
}

export function fetchPipelineRunsPage(params: {
  page?: number;
  pageSize?: number;
}): Promise<Paginated<PipelineRunRow>> {
  return apiGetJson<Paginated<PipelineRunRow>>('/api/runs/', {
    page: params.page ?? 1,
    page_size: params.pageSize ?? 20,
  });
}

export async function loadArticlesForFeed(options: {
  page: number;
  pageSize?: number;
  categorySlug?: string;
}): Promise<{ articles: Article[]; hasMore: boolean; runId?: number }> {
  const categorySlug =
    options.categorySlug && options.categorySlug !== 'trending' && options.categorySlug !== 'quiz'
      ? options.categorySlug
      : undefined;
  const page = await fetchTopViralPage({
    page: options.page,
    pageSize: options.pageSize ?? 20,
    categorySlug,
  });
  const trendingCutoff =
    options.categorySlug === 'trending' || !options.categorySlug ? 12 : 8;
  const articles = mapTopViralResultsToArticles(page.results, { trendingCutoff });
  const hasMore = Boolean(page.next);
  const runId = page.results[0]?.run_id;
  return { articles, hasMore, runId };
}
