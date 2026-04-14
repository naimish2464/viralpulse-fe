/** UI article card / list shape (backed by API mappers). */

export interface Author {
  id: string;
  name: string;
  avatar: string;
}

export interface Article {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  author: Author;
  date: string;
  readTime: string;
  tags: string[];
  isFeatured?: boolean;
  isTrending?: boolean;
}

/** Quiz grid cards — data sourced from trending articles (no separate quiz API). */
export interface Quiz {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  questionCount: number;
  author: Author;
  date: string;
}

export interface NavCategory {
  id: string;
  name: string;
  slug: string;
}
