import { Link } from 'react-router';
import { TrendingUp } from 'lucide-react';
import type { Article } from '../../types/article';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ArticleListItemProps {
  article: Article;
  showTrending?: boolean;
}

export function ArticleListItem({ article, showTrending }: ArticleListItemProps) {
  const isQuiz = article.category.toLowerCase() === 'quiz';

  return (
    <Link
      to={`/article/${article.id}`}
      className="group flex gap-3 md:gap-4 hover:bg-gray-50 transition-colors p-3 md:p-4"
    >
      {/* Image Container */}
      <div className="relative w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-28 flex-shrink-0 overflow-hidden rounded">
        <ImageWithFallback
          src={article.image}
          alt={article.title}
          className="w-full h-full object-cover"
        />
        {/* Quiz Badge */}
        {isQuiz && (
          <div className="absolute top-2 left-2 w-10 h-10 sm:w-12 sm:h-12 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-[10px] sm:text-xs font-black text-gray-900">QUIZ</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 py-1">
        {/* Trending Badge */}
        {showTrending && article.isTrending && (
          <div className="flex items-center gap-1 mb-1">
            <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-red-600" />
            <span className="text-xs sm:text-sm font-bold text-red-600">Trending</span>
          </div>
        )}

        {/* Title */}
        <h3 className="text-sm sm:text-base md:text-lg font-bold text-gray-900 group-hover:text-red-600 transition-colors line-clamp-2 md:line-clamp-3 mb-1 md:mb-2">
          {article.title}
        </h3>

        {/* Description - Hidden on mobile, shown on larger screens */}
        <p className="hidden md:block text-sm text-gray-600 line-clamp-2 mb-2">
          {article.description}
        </p>

        {/* Meta Info */}
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="font-medium text-gray-700">{article.category}</span>
          <span>•</span>
          <span>{article.readTime}</span>
        </div>
      </div>
    </Link>
  );
}