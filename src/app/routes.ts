import { createBrowserRouter } from "react-router";
import Root from "./pages/Root";
import Home from "./pages/Home";
import CategoryPage from "./pages/CategoryPage";
import ArticlePage from "./pages/ArticlePage";
import QuizPage from "./pages/QuizPage";
import NotFound from "./pages/NotFound";
import AdminDashboard from "./pages/AdminDashboard";
import SearchPage from "./pages/SearchPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "category/:slug", Component: CategoryPage },
      { path: "article/:id", Component: ArticlePage },
      { path: "search", Component: SearchPage },
      { path: "quiz/:id", Component: QuizPage },
      { path: "*", Component: NotFound },
    ],
  },
  {
    path: "/admin",
    Component: AdminDashboard,
  },
]);
