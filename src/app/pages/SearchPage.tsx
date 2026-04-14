import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { fetchArticleSearchPage, type ArticleSearchHit } from '../../lib/trendEngineApi';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const qParam = (searchParams.get('q') || '').trim();
  const [query, setQuery] = useState(qParam);
  const [hits, setHits] = useState<ArticleSearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setQuery(qParam);
  }, [qParam]);

  useEffect(() => {
    if (qParam.length < 2) {
      setHits([]);
      setError(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const page = await fetchArticleSearchPage({ q: qParam, page: 1, pageSize: 30 });
        if (!cancelled) setHits(page.results);
      } catch (e: unknown) {
        if (!cancelled) {
          setHits([]);
          setError(e instanceof Error ? e.message : 'Search failed');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [qParam]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next = query.trim();
    if (next.length < 2) return;
    setSearchParams({ q: next });
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-black text-gray-900 mb-6">Search</h1>
      <form onSubmit={onSubmit} className="flex gap-2 mb-8">
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search articles…"
          className="flex-1"
          aria-label="Search query"
        />
        <Button type="submit">Search</Button>
      </form>

      {qParam.length > 0 && qParam.length < 2 && (
        <p className="text-gray-600 text-sm">Enter at least 2 characters.</p>
      )}

      {loading && <p className="text-gray-600">Loading…</p>}
      {error && <p className="text-red-600 text-sm">{error}</p>}

      {!loading && qParam.length >= 2 && hits.length === 0 && !error && (
        <p className="text-gray-600">No articles found.</p>
      )}

      <ul className="divide-y divide-gray-200 border border-gray-200 rounded-lg bg-white">
        {hits.map((h) => (
          <li key={h.id}>
            <Link
              to={`/article/${h.id}`}
              className="block px-4 py-3 hover:bg-red-50 transition-colors"
            >
              <span className="font-semibold text-gray-900">{h.title}</span>
              <span className="block text-xs text-gray-500 mt-1">{h.domain}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
