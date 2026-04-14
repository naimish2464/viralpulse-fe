import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { fetchArticleDetail } from '../../lib/trendEngineApi';
import { buildQuizQuestionsFromArticle, type DynamicQuizQuestion } from '../../lib/buildQuizFromArticle';
import type { ArticleDetailDto } from '../../lib/trendEngineApi';

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<ArticleDetailDto | null>(null);
  const [questions, setQuestions] = useState<DynamicQuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const d = await fetchArticleDetail(id);
        if (cancelled) return;
        setDetail(d);
        setQuestions(buildQuizQuestionsFromArticle(d));
        setCurrentQuestion(0);
        setAnswers({});
        setShowResults(false);
      } catch {
        if (cancelled) return;
        setDetail(null);
        setQuestions([]);
        setLoadError('Could not load this quiz story.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!id) {
    return null;
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center text-gray-600">Loading quiz…</div>
    );
  }

  if (loadError || !detail || questions.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl font-black text-gray-900 mb-4">Quiz Not Found</h1>
        <p className="text-gray-600 mb-8">{loadError || 'No questions available for this story yet.'}</p>
        <Link to="/category/quiz">
          <Button>Back to Quizzes</Button>
        </Link>
      </div>
    );
  }

  const handleAnswer = (optionIndex: number) => {
    setAnswers({ ...answers, [currentQuestion]: optionIndex });

    if (currentQuestion < questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestion(currentQuestion + 1);
      }, 300);
    } else {
      setTimeout(() => {
        setShowResults(true);
      }, 300);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const summary =
    detail.enrichment?.summary?.trim() ||
    detail.extractive_summary?.trim() ||
    detail.title;
  const topic = detail.enrichment?.main_topic?.trim() || detail.category;

  if (showResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 py-8">
        <div className="container mx-auto px-4">
          <Link
            to="/category/quiz"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Quizzes
          </Link>

          <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="mb-6">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">🎉</span>
              </div>
              <h1 className="text-3xl font-black text-gray-900 mb-2">Quiz Complete!</h1>
              <p className="text-lg text-gray-600">
                You&apos;ve answered all {questions.length} questions
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Your snapshot</h2>
              <p className="text-xl text-purple-700 font-semibold mb-4">{topic}</p>
              <p className="text-gray-700 text-left">{summary}</p>
            </div>

            <div className="flex gap-4 justify-center">
              <Button onClick={resetQuiz} variant="outline">
                <RefreshCw className="w-4 h-4 mr-2" />
                Retake Quiz
              </Button>
              <Link to={`/article/${detail.id}`}>
                <Button className="bg-purple-600 hover:bg-purple-700">Read full story</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 py-8">
      <div className="container mx-auto px-4">
        <Link
          to="/category/quiz"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Quizzes
        </Link>

        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-6">
            <div className="relative aspect-video">
              <ImageWithFallback
                src={detail.hero_image_url}
                alt={detail.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-purple-900/60 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <Badge className="bg-purple-600 text-white hover:bg-purple-700 mb-2">Quiz</Badge>
                <h1 className="text-2xl md:text-3xl font-black text-white">{detail.title}</h1>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-600">
                Question {currentQuestion + 1} of {questions.length}
              </span>
              <span className="text-sm font-semibold text-purple-600">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-600 to-pink-600 h-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{q.question}</h2>
            <div className="grid gap-3">
              {q.options.map((option, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleAnswer(index)}
                  className="p-4 text-left border-2 border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all duration-200 font-medium text-gray-900 group"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-purple-600 group-hover:text-white flex items-center justify-center font-bold transition-colors">
                      {String.fromCharCode(65 + index)}
                    </span>
                    {option}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
