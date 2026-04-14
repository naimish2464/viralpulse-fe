import { useEffect, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { loadArticlesForFeed } from '../../lib/trendEngineApi';
import { articleToQuiz } from '../../lib/articleToQuiz';
import type { Quiz } from '../../types/article';
import { QuizCard } from './QuizCard';

export function QuizSection() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { articles } = await loadArticlesForFeed({
          page: 1,
          pageSize: 8,
          categorySlug: 'entertainment',
        });
        if (cancelled) return;
        setQuizzes(
          articles.map((a) => articleToQuiz(a, Math.min(15, Math.max(5, 3 + a.tags.length)))),
        );
      } catch {
        if (!cancelled) setQuizzes([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (quizzes.length === 0) return null;

  return (
    <section className="py-8 bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 mb-6">
          <HelpCircle className="w-6 h-6 text-purple-600" />
          <h2 className="text-3xl font-black text-gray-900">Trending Quizzes</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} />
          ))}
        </div>
      </div>
    </section>
  );
}
