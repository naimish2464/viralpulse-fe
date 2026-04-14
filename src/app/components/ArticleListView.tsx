import { useState } from 'react';
import type { Article } from '../../types/article';
import { ArticleListItem } from './ArticleListItem';
import { Button } from './ui/button';
import { Loader2 } from 'lucide-react';

interface ArticleListViewProps {
  articles: Article[];
  showTrending?: boolean;
  /** When set, "Load more" calls the server instead of slicing the current page client-side. */
  onLoadMore?: () => Promise<void>;
  hasMoreRemote?: boolean;
  isLoadingMore?: boolean;
  isInitialLoading?: boolean;
  loadError?: string | null;
}

export function ArticleListView({
  articles,
  showTrending = true,
  onLoadMore,
  hasMoreRemote,
  isLoadingMore,
  isInitialLoading,
  loadError,
}: ArticleListViewProps) {
  const [displayCount, setDisplayCount] = useState(10);
  const [isLoading, setIsLoading] = useState(false);

  const remoteMode = Boolean(onLoadMore);
  const displayedArticles = remoteMode ? articles : articles.slice(0, displayCount);
  const hasMore = remoteMode ? Boolean(hasMoreRemote) : displayCount < articles.length;

  const handleLoadMore = () => {
    if (remoteMode && onLoadMore) {
      setIsLoading(true);
      void onLoadMore()
        .catch(() => {})
        .finally(() => setIsLoading(false));
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setDisplayCount((prev) => Math.min(prev + 10, articles.length));
      setIsLoading(false);
    }, 500);
  };

  const busy = isLoading || Boolean(isLoadingMore);

  return (
    <div className="w-full">
      {loadError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {loadError}
        </div>
      )}
      {/* Article List */}
      <div className="divide-y divide-gray-200 bg-white rounded-lg border border-gray-200">
        {isInitialLoading && (
          <div className="flex items-center justify-center gap-2 py-16 text-gray-600">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="font-medium">Loading stories…</span>
          </div>
        )}
        {!isInitialLoading &&
          displayedArticles.map((article) => (
            <ArticleListItem
              key={article.id}
              article={article}
              showTrending={showTrending}
            />
          ))}
      </div>

      {/* Load More Button */}
      {!isInitialLoading && hasMore && (
        <div className="flex justify-center py-8">
          <Button
            onClick={handleLoadMore}
            disabled={busy}
            size="lg"
            className="bg-red-600 hover:bg-red-700 text-white min-w-[200px]"
          >
            {busy ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              'Load More'
            )}
          </Button>
        </div>
      )}

      {/* End Message */}
      {!isInitialLoading && !hasMore && articles.length > 10 && (
        <div className="text-center py-8 text-gray-500">
          <p className="font-medium">You've reached the end!</p>
          <p className="text-sm mt-1">No more articles to show</p>
        </div>
      )}
    </div>
  );
}
