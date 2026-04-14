import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { fetchArticleSearchPage, fetchMetaCategories, fetchTopViralPage } from '../../lib/trendEngineApi';

export function HeroSection() {
  const [categoryCount, setCategoryCount] = useState<number | null>(null);
  const [articleCount, setArticleCount] = useState<number | null>(null);
  const [quizHintCount, setQuizHintCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [meta, viral, searchQuiz] = await Promise.all([
          fetchMetaCategories(),
          fetchTopViralPage({ page: 1, pageSize: 1 }),
          fetchArticleSearchPage({ q: 'quiz', page: 1, pageSize: 1 }).catch(() => null),
        ]);
        if (cancelled) return;
        setCategoryCount(meta.categories.length);
        setArticleCount(viral.count);
        setQuizHintCount(searchQuiz?.count ?? 0);
      } catch {
        if (!cancelled) {
          setCategoryCount(null);
          setArticleCount(null);
          setQuizHintCount(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const fmt = (n: number | null) => (n == null ? '—' : n > 999 ? `${Math.round(n / 100) / 10}k+` : `${n}+`);

  return (
    <section className="bg-gradient-to-r from-red-600 to-pink-600 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-semibold">Welcome to BuzzFeed</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-4 leading-tight">
            News, Quizzes & Trending Stories
          </h1>
          <p className="text-lg md:text-xl text-white/90 mb-6">
            Discover the most shareable content on the internet. From breaking news to fun quizzes,
            we&apos;ve got it all.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg px-6 py-3">
              <div className="font-black text-2xl">{fmt(categoryCount)}</div>
              <div className="text-white/80">Categories</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg px-6 py-3">
              <div className="font-black text-2xl">{fmt(articleCount)}</div>
              <div className="text-white/80">Articles</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg px-6 py-3">
              <div className="font-black text-2xl">{fmt(quizHintCount)}</div>
              <div className="text-white/80">Quizzes</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
