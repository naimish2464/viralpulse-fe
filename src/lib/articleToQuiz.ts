import type { Article, Quiz } from '../types/article';

export function articleToQuiz(a: Article, questionCount: number): Quiz {
  return {
    id: a.id,
    title: a.title,
    description: a.description,
    image: a.image,
    category: 'Quiz',
    questionCount,
    author: a.author,
    date: a.date,
  };
}
