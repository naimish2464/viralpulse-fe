import { Link } from 'react-router';
import { Clock } from 'lucide-react';
import type { Article } from '../../types/article';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Badge } from './ui/badge';

interface ArticleCardProps {
  article: Article;
  variant?: 'default' | 'featured' | 'small';
}

export function ArticleCard({ article, variant = 'default' }: ArticleCardProps) {
  if (variant === 'featured') {
    return (
      <Link
        to={`/article/${article.id}`}
        className="group block overflow-hidden rounded-lg bg-white shadow-md hover:shadow-xl transition-shadow duration-300 animate-fadeIn"
      >
        <div className="relative aspect-[16/9] overflow-hidden">
          <ImageWithFallback
            src={article.image}
            alt={article.title}
            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-4 left-4">
            <Badge className="bg-red-600 text-white hover:bg-red-700">
              {article.category}
            </Badge>
          </div>
        </div>
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 group-hover:text-red-600 transition-colors mb-3 line-clamp-2">
            {article.title}
          </h2>
          <p className="text-gray-600 mb-4 line-clamp-2">{article.description}</p>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <ImageWithFallback
                src={article.author.avatar}
                alt={article.author.name}
                className="w-8 h-8 rounded-full object-cover"
              />
              <span className="font-medium">{article.author.name}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{article.readTime}</span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'small') {
    return (
      <Link
        to={`/article/${article.id}`}
        className="group flex gap-4 hover:bg-gray-50 rounded-lg p-3 transition-colors"
      >
        <div className="relative w-24 h-24 flex-shrink-0 overflow-hidden rounded-md">
          <ImageWithFallback
            src={article.image}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <Badge variant="outline" className="mb-2 text-xs">
            {article.category}
          </Badge>
          <h3 className="font-bold text-gray-900 group-hover:text-red-600 transition-colors line-clamp-2 mb-1">
            {article.title}
          </h3>
          <p className="text-xs text-gray-500">{article.readTime}</p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/article/${article.id}`}
      className="group block overflow-hidden rounded-lg bg-white border border-gray-200 hover:shadow-lg transition-all duration-300"
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <ImageWithFallback
          src={article.image}
          alt={article.title}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3">
          <Badge className="bg-red-600 text-white hover:bg-red-700">
            {article.category}
          </Badge>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-900 group-hover:text-red-600 transition-colors mb-2 line-clamp-2">
          {article.title}
        </h3>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{article.description}</p>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <ImageWithFallback
              src={article.author.avatar}
              alt={article.author.name}
              className="w-6 h-6 rounded-full object-cover"
            />
            <span className="font-medium">{article.author.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>{article.readTime}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}