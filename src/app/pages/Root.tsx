import { Outlet } from 'react-router';
import { Toaster } from 'sonner';
import { Header } from '../components/Header';
import { ScrollToTop } from '../components/ScrollToTop';

export default function Root() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Toaster richColors position="top-center" />
      <ScrollToTop />
    </div>
  );
}