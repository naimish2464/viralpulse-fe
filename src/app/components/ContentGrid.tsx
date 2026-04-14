import type { Article } from '../../types/article';
import { ArticleCard } from './ArticleCard';

interface ContentGridProps {
  articles: Article[];
  title?: string;
}

export function ContentGrid({ articles, title }: ContentGridProps) {
  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        {title && <h2 className="text-3xl font-black text-gray-900 mb-6">{title}</h2>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="default" />
          ))}
        </div>
      </div>
    </section>
  );
}
