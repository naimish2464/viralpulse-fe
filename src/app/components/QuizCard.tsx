import { Link } from 'react-router';
import { HelpCircle } from 'lucide-react';
import type { Quiz } from '../../types/article';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Badge } from './ui/badge';

interface QuizCardProps {
  quiz: Quiz;
}

export function QuizCard({ quiz }: QuizCardProps) {
  return (
    <Link
      to={`/quiz/${quiz.id}`}
      className="group block overflow-hidden rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 hover:border-purple-400 hover:shadow-xl transition-all duration-300"
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <ImageWithFallback
          src={quiz.image}
          alt={quiz.title}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-purple-900/60 to-transparent" />
        <div className="absolute top-3 left-3">
          <Badge className="bg-purple-600 text-white hover:bg-purple-700">
            <HelpCircle className="w-3 h-3 mr-1" />
            Quiz
          </Badge>
        </div>
        <div className="absolute bottom-3 right-3">
          <Badge variant="secondary" className="bg-white/90 text-purple-900">
            {quiz.questionCount} Questions
          </Badge>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-900 group-hover:text-purple-600 transition-colors mb-2 line-clamp-2">
          {quiz.title}
        </h3>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{quiz.description}</p>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <ImageWithFallback
            src={quiz.author.avatar}
            alt={quiz.author.name}
            className="w-6 h-6 rounded-full object-cover"
          />
          <span className="font-medium">{quiz.author.name}</span>
        </div>
      </div>
    </Link>
  );
}
