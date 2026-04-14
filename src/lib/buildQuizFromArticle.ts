import type { ArticleDetailDto } from './trendEngineApi';

export interface DynamicQuizQuestion {
  id: number;
  question: string;
  options: string[];
}

export function buildQuizQuestionsFromArticle(d: ArticleDetailDto): DynamicQuizQuestion[] {
  const ideas = d.enrichment?.content_angle_ideas?.filter((x) => String(x).trim()) ?? [];
  if (ideas.length >= 3) {
    return ideas.slice(0, 5).map((idea, idx) => ({
      id: idx + 1,
      question: idea.length > 140 ? `${idea.slice(0, 137)}…` : idea,
      options: ['Strongly agree', 'Somewhat', 'Neutral', 'Not for me'],
    }));
  }

  const shortTitle = d.title.length > 70 ? `${d.title.slice(0, 67)}…` : d.title;
  const topic = (d.enrichment?.main_topic || d.category || 'this story').trim();

  return [
    {
      id: 1,
      question: `What drew you to “${shortTitle}”?`,
      options: ['Headline', 'Topic', 'Source', 'Image or preview'],
    },
    {
      id: 2,
      question: `How familiar are you with ${topic}?`,
      options: ['Very', 'Somewhat', 'New to it', 'Just browsing'],
    },
    {
      id: 3,
      question: 'Would you share this story?',
      options: ['Yes, right away', 'Maybe later', 'Only with friends', 'Probably not'],
    },
    {
      id: 4,
      question: 'How timely does this feel?',
      options: ['Breaking', 'Recent', 'Evergreen', 'Not sure'],
    },
    {
      id: 5,
      question: 'What should we surface next for you?',
      options: ['More like this', 'Different angle', 'Lighter stories', 'Deeper dives'],
    },
  ];
}
