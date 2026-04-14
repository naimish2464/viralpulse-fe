import { useCallback, useEffect, useRef, useState } from 'react';
import { ArticleListView } from '../components/ArticleListView';
import { TrendingSidebar } from '../components/TrendingSidebar';
import { ApiError, loadArticlesForFeed } from '../../lib/trendEngineApi';
import type { Article } from '../../types/article';

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [trendingArticles, setTrendingArticles] = useState<Article[]>([]);
  const pageRef = useRef(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(() => true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const [feed, side] = await Promise.all([
          loadArticlesForFeed({ page: 1, pageSize: 20, categorySlug: undefined }),
          loadArticlesForFeed({ page: 1, pageSize: 15, categorySlug: 'trending' }),
        ]);
        if (cancelled) return;
        setArticles(feed.articles);
        setHasMore(feed.hasMore);
        pageRef.current = 1;
        setTrendingArticles(side.articles);
      } catch (e) {
        if (cancelled) return;
        if (e instanceof ApiError && e.status === 503) {
          setLoadError('Stories are temporarily unavailable. Please try again shortly.');
        } else {
          setLoadError('Could not load stories. Check your connection and try again.');
        }
        setArticles([]);
        setHasMore(false);
        setTrendingArticles([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const onLoadMore = useCallback(async () => {
    const next = pageRef.current + 1;
    const { articles: nextChunk, hasMore: more } = await loadArticlesForFeed({
      page: next,
      pageSize: 20,
      categorySlug: undefined,
    });
    pageRef.current = next;
    setArticles((prev) => [...prev, ...nextChunk]);
    setHasMore(more);
  }, []);

  return (
    <div className="container mx-auto px-3 sm:px-4 md:px-6 py-4 md:py-6">
      <div className="flex flex-col lg:flex-row gap-4 md:gap-6">
        <div className="flex-1 lg:max-w-3xl">
          <ArticleListView
            articles={articles}
            showTrending={true}
            onLoadMore={loading || loadError ? undefined : onLoadMore}
            hasMoreRemote={loadError ? false : hasMore}
            isInitialLoading={loading}
            loadError={loadError}
          />

          <div className="lg:hidden mt-6">
            <TrendingSidebar articles={trendingArticles} />
          </div>
        </div>

        <aside className="hidden lg:block lg:w-80">
          <TrendingSidebar articles={trendingArticles} />
        </aside>
      </div>
    </div>
  );
}
