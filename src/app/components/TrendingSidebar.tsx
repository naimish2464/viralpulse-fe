import { Link } from 'react-router';
import type { Article } from '../../types/article';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface TrendingItemProps {
  article: Article;
  rank: number;
}

function TrendingItem({ article, rank }: TrendingItemProps) {
  const isQuiz = article.category.toLowerCase() === 'quiz';

  return (
    <Link
      to={`/article/${article.id}`}
      className="group flex gap-3 hover:bg-red-50 transition-colors p-3 rounded-lg"
    >
      {/* Rank */}
      <div className="flex-shrink-0 w-8 h-8 bg-red-600 text-white rounded font-black flex items-center justify-center text-lg">
        {rank}
      </div>

      {/* Image */}
      <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded">
        <ImageWithFallback
          src={article.image}
          alt={article.title}
          className="w-full h-full object-cover"
        />
        {/* Quiz Badge */}
        {isQuiz && (
          <div className="absolute top-1 left-1 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-[8px] font-black text-gray-900">QUIZ</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-bold text-gray-900 group-hover:text-red-600 transition-colors line-clamp-3">
          {article.title}
        </h4>
      </div>
    </Link>
  );
}

interface TrendingSidebarProps {
  articles: Article[];
}

export function TrendingSidebar({ articles }: TrendingSidebarProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden lg:sticky lg:top-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-red-500 px-4 py-3">
        <h2 className="text-base md:text-lg font-black text-white flex items-center gap-2">
          🔥 Trending Now
        </h2>
      </div>

      {/* List */}
      <div className="divide-y divide-gray-200">
        {articles.slice(0, 5).map((article, index) => (
          <TrendingItem key={article.id} article={article} rank={index + 1} />
        ))}
      </div>
    </div>
  );
}