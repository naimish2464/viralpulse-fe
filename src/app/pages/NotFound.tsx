import { Link } from 'react-router';
import { Home } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-9xl font-black text-gray-200 mb-4">404</h1>
        <h2 className="text-4xl font-black text-gray-900 mb-4">Page Not Found</h2>
        <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
          Oops! The page you're looking for doesn't exist. It might have been moved or deleted.
        </p>
        <Link to="/">
          <Button size="lg" className="bg-red-600 hover:bg-red-700">
            <Home className="w-5 h-5 mr-2" />
            Back to Homepage
          </Button>
        </Link>
      </div>
    </div>
  );
}
