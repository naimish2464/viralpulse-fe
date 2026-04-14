import { useEffect, useState } from 'react';
import { fetchTopViralPage } from '../../lib/trendEngineApi';
import { mapTopViralResultsToArticles } from '../../lib/mapTopViralToArticle';
import type { Article } from '../../types/article';
import { ArticleCard } from './ArticleCard';

export function FeaturedSection() {
  const [featuredArticles, setFeaturedArticles] = useState<Article[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const page = await fetchTopViralPage({ page: 1, pageSize: 6 });
        if (cancelled) return;
        const mapped = mapTopViralResultsToArticles(page.results, { trendingCutoff: 6 });
        setFeaturedArticles(mapped.filter((a) => a.isFeatured).slice(0, 2));
      } catch {
        if (!cancelled) setFeaturedArticles([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (featuredArticles.length === 0) return null;

  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {featuredArticles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="featured" />
          ))}
        </div>
      </div>
    </section>
  );
}
