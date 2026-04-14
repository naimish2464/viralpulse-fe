export function ArticleCardSkeleton() {
  return (
    <div className="block overflow-hidden rounded-lg bg-white border border-gray-200 animate-pulse">
      <div className="relative aspect-[16/9] bg-gray-200" />
      <div className="p-4">
        <div className="h-4 bg-gray-200 rounded w-20 mb-3" />
        <div className="h-6 bg-gray-200 rounded mb-2" />
        <div className="h-6 bg-gray-200 rounded w-3/4 mb-3" />
        <div className="h-4 bg-gray-200 rounded mb-2" />
        <div className="h-4 bg-gray-200 rounded w-2/3 mb-3" />
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-gray-200 rounded-full" />
          <div className="h-3 bg-gray-200 rounded w-24" />
        </div>
      </div>
    </div>
  );
}
