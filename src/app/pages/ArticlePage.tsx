import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router';
import { Clock, Share2 } from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { TrendingSidebar } from '../components/TrendingSidebar';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ArticleListItem } from '../components/ArticleListItem';
import {
  fetchArticleDetail,
  fetchArticleRelatedPage,
  fetchMetaCategories,
  fetchTopViralPage,
} from '../../lib/trendEngineApi';
import { mapArticleDetailToArticle, buildSeoModel } from '../../lib/mapArticleDetail';
import { mapRelatedHitToArticle } from '../../lib/mapHitsToArticle';
import { mapTopViralResultsToArticles } from '../../lib/mapTopViralToArticle';
import { applyDocumentSeo } from '../../lib/applyDocumentSeo';
import type { Article } from '../../types/article';
import type { ArticleDetailDto, CategoryMeta } from '../../lib/trendEngineApi';

function categoryHrefFromMeta(categoryRss: string, meta: CategoryMeta[]): string {
  const key = (categoryRss || '').trim().toLowerCase();
  const row = meta.find((c) => c.rss_key && c.rss_key.toLowerCase() === key);
  const slug = row?.slug ?? key.replace(/_/g, '-');
  return `/category/${slug}`;
}

function paragraphsFromDetail(d: ArticleDetailDto): string[] {
  const enr = d.enrichment;
  const paras: string[] = [];
  const lead = (enr?.summary || d.extractive_summary || '').trim();
  if (lead) paras.push(lead);
  const chunks = [enr?.why_trending, enr?.why_people_care, enr?.who_should_care]
    .map((x) => (x || '').trim())
    .filter(Boolean);
  paras.push(...chunks);
  const body = (d.body || '').trim();
  if (body) {
    const split = body
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    paras.push(...split.slice(0, 6));
  }
  if (paras.length === 0) paras.push('This story is being enriched. Check back shortly for more detail.');
  return paras.slice(0, 8);
}

export default function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [detail, setDetail] = useState<ArticleDetailDto | null>(null);
  const [metaCategories, setMetaCategories] = useState<CategoryMeta[]>([]);
  const [trendingArticles, setTrendingArticles] = useState<Article[]>([]);
  const [relatedArticles, setRelatedArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchMetaCategories()
      .then((r) => {
        if (!cancelled) setMetaCategories(r.categories);
      })
      .catch(() => {
        if (!cancelled) setMetaCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    let releaseSeo: (() => void) | undefined;
    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const d = await fetchArticleDetail(id);
        if (cancelled) return;
        setDetail(d);
        setArticle(mapArticleDetailToArticle(d));
        releaseSeo = applyDocumentSeo(buildSeoModel(d, d.title));
      } catch {
        if (cancelled) return;
        setArticle(null);
        setDetail(null);
        setLoadError('Could not load this article.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
      releaseSeo?.();
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const side = await fetchTopViralPage({ page: 1, pageSize: 12 });
        if (cancelled) return;
        const mapped = mapTopViralResultsToArticles(side.results, { trendingCutoff: 12 });
        setTrendingArticles(mapped);
      } catch {
        if (!cancelled) setTrendingArticles([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!id || !detail) return;
    let cancelled = false;
    (async () => {
      try {
        const page = await fetchArticleRelatedPage({
          articleId: id,
          page: 1,
          pageSize: 8,
        });
        if (cancelled) return;
        const mapped = page.results
          .filter((h) => String(h.id) !== String(id))
          .slice(0, 4)
          .map(mapRelatedHitToArticle);
        setRelatedArticles(mapped);
      } catch {
        if (!cancelled) setRelatedArticles([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, detail]);

  const categoryHref = useMemo(() => {
    if (!article) return '/';
    return categoryHrefFromMeta(
      detail?.category || article.category.toLowerCase().replace(/\s+/g, '_'),
      metaCategories,
    );
  }, [article, detail, metaCategories]);

  if (!id) {
    return null;
  }

  if (!loading && (!article || loadError)) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl font-black text-gray-900 mb-4">Article Not Found</h1>
        <p className="text-gray-600 mb-8">The article you&apos;re looking for doesn&apos;t exist or could not be loaded.</p>
        <Link to="/">
          <Button>Go to Homepage</Button>
        </Link>
      </div>
    );
  }

  if (loading || !article) {
    return (
      <div className="container mx-auto px-3 sm:px-4 md:px-6 py-16 flex justify-center text-gray-600">
        <span className="font-medium">Loading article…</span>
      </div>
    );
  }

  const paras = detail ? paragraphsFromDetail(detail) : [article.description];
  const takeawayIdeas = detail?.enrichment?.content_angle_ideas?.length
    ? detail.enrichment.content_angle_ideas
    : null;

  return (
    <div className="container mx-auto px-3 sm:px-4 md:px-6 py-4 md:py-6">
      <div className="flex flex-col lg:flex-row gap-4 md:gap-6">
        <div className="flex-1 lg:max-w-3xl">
          <Breadcrumbs
            items={[
              { label: article.category, href: categoryHref },
              { label: article.title },
            ]}
          />

          <article className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="p-4 md:p-6">
              <Badge className="bg-red-600 text-white hover:bg-red-700 mb-3">{article.category}</Badge>

              <h1 className="text-2xl md:text-3xl lg:text-4xl font-black text-gray-900 mb-4 leading-tight">
                {article.title}
              </h1>

              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                <div className="flex items-center gap-3 text-xs md:text-sm text-gray-500">
                  <span>
                    {new Date(article.date).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{article.readTime}</span>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  <Share2 className="w-4 h-4 md:mr-2" />
                  <span className="hidden md:inline">Share</span>
                </Button>
              </div>

              <div className="relative aspect-video overflow-hidden rounded-lg mb-6">
                <ImageWithFallback
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="prose prose-sm md:prose-base max-w-none mb-8">
                {paras.map((text, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'text-lg md:text-xl text-gray-700 leading-relaxed mb-6'
                        : 'text-gray-700 leading-relaxed mb-6'
                    }
                  >
                    {text}
                  </p>
                ))}

                <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-4">Key Takeaways</h2>

                {takeawayIdeas ? (
                  takeawayIdeas.map((idea, idx) => (
                    <p key={`k-${idx}`} className="text-gray-700 leading-relaxed mb-6">
                      {idea}
                    </p>
                  ))
                ) : (
                  <p className="text-gray-600 leading-relaxed mb-6">
                    Angle ideas will appear here once enrichment completes for this story.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
                {article.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
          </article>

          {relatedArticles.length > 0 && (
            <div className="mt-6 md:mt-8">
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="px-4 py-4 md:px-6 md:py-5 border-b border-gray-200">
                  <h2 className="text-xl md:text-2xl font-black text-gray-900">You Might Also Like</h2>
                </div>
                <div className="divide-y divide-gray-200">
                  {relatedArticles.map((relatedArticle) => (
                    <ArticleListItem
                      key={relatedArticle.id}
                      article={relatedArticle}
                      showTrending={false}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <aside className="hidden lg:block lg:w-80">
          <TrendingSidebar articles={trendingArticles} />
        </aside>
      </div>
    </div>
  );
}
