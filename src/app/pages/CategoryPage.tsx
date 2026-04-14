import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { ArticleListView } from '../components/ArticleListView';
import { TrendingSidebar } from '../components/TrendingSidebar';
import { QuizCard } from '../components/QuizCard';
import { fetchMetaCategories, loadArticlesForFeed } from '../../lib/trendEngineApi';
import { articleToQuiz } from '../../lib/articleToQuiz';
import type { Article, NavCategory, Quiz } from '../../types/article';

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [navCategories, setNavCategories] = useState<NavCategory[]>([]);
  const [metaLoading, setMetaLoading] = useState(true);
  const [articles, setArticles] = useState<Article[]>([]);
  const [quizCards, setQuizCards] = useState<Quiz[]>([]);
  const [trendingArticles, setTrendingArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(() => Boolean(slug && slug !== 'quiz'));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const pageRef = useRef(1);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { categories } = await fetchMetaCategories();
        if (cancelled) return;
        setNavCategories(
          categories.map((c) => ({
            id: c.slug,
            name: c.label,
            slug: c.slug,
          })),
        );
      } catch {
        if (!cancelled) setNavCategories([]);
      } finally {
        if (!cancelled) setMetaLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const category = slug ? navCategories.find((c) => c.slug === slug) : undefined;

  useEffect(() => {
    if (!slug || !category || slug === 'quiz') return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const [feed, side] = await Promise.all([
          loadArticlesForFeed({ page: 1, pageSize: 20, categorySlug: slug }),
          loadArticlesForFeed({ page: 1, pageSize: 15, categorySlug: 'trending' }),
        ]);
        if (cancelled) return;
        setArticles(feed.articles);
        setHasMore(feed.hasMore);
        pageRef.current = 1;
        setTrendingArticles(side.articles);
      } catch {
        if (cancelled) return;
        setLoadError('Could not load live stories for this category.');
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
  }, [slug, category]);

  useEffect(() => {
    if (slug !== 'quiz') return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const [feed, side] = await Promise.all([
          loadArticlesForFeed({ page: 1, pageSize: 12, categorySlug: 'entertainment' }),
          loadArticlesForFeed({ page: 1, pageSize: 15, categorySlug: 'trending' }),
        ]);
        if (cancelled) return;
        setQuizCards(
          feed.articles.map((a) => articleToQuiz(a, Math.min(15, Math.max(5, 3 + a.tags.length)))),
        );
        setTrendingArticles(side.articles);
      } catch {
        if (cancelled) return;
        setLoadError('Could not load quiz picks.');
        setQuizCards([]);
        setTrendingArticles([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const onLoadMore = useCallback(async () => {
    if (!slug || slug === 'quiz') return;
    const next = pageRef.current + 1;
    const { articles: nextChunk, hasMore: more } = await loadArticlesForFeed({
      page: next,
      pageSize: 20,
      categorySlug: slug,
    });
    pageRef.current = next;
    setArticles((prev) => [...prev, ...nextChunk]);
    setHasMore(more);
  }, [slug]);

  if (metaLoading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center text-gray-600">
        Loading category…
      </div>
    );
  }

  if (!slug || !category) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl font-black text-gray-900 mb-4">Category Not Found</h1>
        <p className="text-gray-600">The category you&apos;re looking for doesn&apos;t exist.</p>
      </div>
    );
  }

  if (slug === 'quiz') {
    return (
      <div className="container mx-auto px-3 sm:px-4 md:px-6 py-4 md:py-6">
        <div className="flex flex-col lg:flex-row gap-4 md:gap-6">
          <div className="flex-1 lg:max-w-3xl">
            <div className="mb-4 md:mb-6">
              <h1 className="text-2xl md:text-3xl font-black text-gray-900 mb-2">{category.name}</h1>
              <p className="text-sm md:text-base text-gray-600">
                Discover your personality, test your knowledge, and have fun!
              </p>
            </div>
            {loadError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {loadError}
              </div>
            )}
            {loading && (
              <p className="text-gray-600 py-8 text-center">Loading quizzes…</p>
            )}
            {!loading && quizCards.length === 0 && !loadError && (
              <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-600">No quiz stories available yet.</p>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
              {!loading &&
                quizCards.map((quiz) => (
                  <QuizCard key={quiz.id} quiz={quiz} />
                ))}
            </div>
          </div>
          <aside className="hidden lg:block lg:w-80">
            <TrendingSidebar articles={trendingArticles} />
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 md:px-6 py-4 md:py-6">
      <div className="flex flex-col lg:flex-row gap-4 md:gap-6">
        <div className="flex-1 lg:max-w-3xl">
          <div className="mb-4 md:mb-6">
            <h1 className="text-2xl md:text-3xl font-black text-gray-900 mb-2">{category.name}</h1>
            <p className="text-sm md:text-base text-gray-600">
              {articles.length} {articles.length === 1 ? 'story' : 'stories'} in this category
            </p>
          </div>
          {articles.length > 0 || loading ? (
            <ArticleListView
              articles={articles}
              showTrending={false}
              onLoadMore={loading || loadError ? undefined : onLoadMore}
              hasMoreRemote={loadError ? false : hasMore}
              isInitialLoading={loading}
              loadError={loadError}
            />
          ) : (
            <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
              <p className="text-gray-600">No articles found in this category.</p>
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
