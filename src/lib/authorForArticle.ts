import type { Author } from '../types/article';

export function authorForArticle(articleId: number, names: string[] | null | undefined): Author {
  const first = names?.map((x) => String(x).trim()).find(Boolean);
  return {
    id: `author-${articleId}`,
    name: first || 'Editorial',
    avatar: '',
  };
}
