import { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { fetchTopViralPage } from '../../lib/trendEngineApi';
import { mapTopViralResultsToArticles } from '../../lib/mapTopViralToArticle';
import type { Article } from '../../types/article';
import { ArticleCard } from './ArticleCard';

export function TrendingSection() {
  const [trendingArticles, setTrendingArticles] = useState<Article[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const page = await fetchTopViralPage({ page: 1, pageSize: 8 });
        if (cancelled) return;
        const mapped = mapTopViralResultsToArticles(page.results, { trendingCutoff: 8 });
        setTrendingArticles(mapped.filter((a) => a.isTrending).slice(0, 4));
      } catch {
        if (!cancelled) setTrendingArticles([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (trendingArticles.length === 0) return null;

  return (
    <section className="py-8 bg-red-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-6 h-6 text-red-600" />
          <h2 className="text-3xl font-black text-gray-900">Trending Now</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingArticles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="default" />
          ))}
        </div>
      </div>
    </section>
  );
}
