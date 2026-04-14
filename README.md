# BuzzFeed-Inspired Content Platform - List View

A modern, mobile-first content aggregation platform built with React, TypeScript, and Tailwind CSS. Features a clean list-based layout with trending articles, quizzes, infinite scroll, and a responsive sidebar.

## 🚀 Features

- **Mobile-First Design**: Optimized for mobile with responsive desktop layout
- **List View Layout**: Clean, scannable article list with images and metadata
- **Trending Indicators**: Red trending arrows and yellow quiz badges
- **Infinite Scroll**: Load more button for progressive content loading
- **Trending Sidebar**: Numbered ranking of hot content
- **Category Navigation**: Easy browsing through different content categories
- **Sticky Header**: Always-accessible navigation
- **Mobile Menu**: Touch-friendly navigation for mobile devices
- **Dynamic Routing**: Fast client-side routing with React Router
- **Smooth Animations**: Hover effects and transitions throughout

## 📱 Design Highlights

### List View
- **Horizontal Layout**: Image on left, content on right
- **Trending Badge**: Red arrow icon with "Trending" text for hot content
- **Quiz Badge**: Yellow circular badge with "QUIZ" text on quiz images
- **Responsive Sizing**: Images scale from 96x96px (mobile) to 160x112px (desktop)
- **Progressive Disclosure**: Descriptions hidden on mobile, shown on larger screens

### Trending Sidebar
- **Numbered Rankings**: 1-5 trending stories with rank indicators
- **Sticky Position**: Follows scroll on desktop
- **Mobile Placement**: Shown below main content on mobile devices
- **Gradient Header**: Eye-catching pink-to-red gradient

### Mobile Optimizations
- **Touch-Friendly**: Large tap targets (48px minimum)
- **Compact Layout**: Efficient use of screen space
- **Readable Typography**: 14-16px base font on mobile
- **Reduced Padding**: Tighter spacing for mobile (12px vs 24px desktop)

## 📁 Project Structure

```
/src
  /app
    /components
      - Header.tsx              # Sticky header with navigation
      - ArticleListItem.tsx     # List item with trending/quiz badges
      - ArticleListView.tsx     # Scrollable list with load more
      - TrendingSidebar.tsx     # Ranked trending content
      - ScrollToTop.tsx         # Floating scroll button
    /pages
      - Root.tsx                # Root layout (no footer)
      - Home.tsx                # Homepage with list + sidebar
      - CategoryPage.tsx        # Category-filtered content
      - ArticlePage.tsx         # Individual article view
      - QuizPage.tsx            # Interactive quiz page
    - App.tsx                   # Main app with router
    - routes.ts                 # Route configuration
  /data
    - mockData.ts               # 20 articles, 4 quizzes, authors
  /styles
    - index.css                 # Global styles and animations
```

## 🎨 Design System

### Colors
- **Primary Red**: #DC2626 - Links, trending badges, CTAs
- **Yellow Quiz**: #FBBF24 - Quiz badges
- **Pink Gradient**: #EC4899 to #DC2626 - Trending header
- **Neutral Grays**: #111827 to #F9FAFB - Text and backgrounds

### Typography
- **Mobile Base**: 14px (0.875rem)
- **Desktop Base**: 16px (1rem)
- **Headlines Mobile**: 14-20px
- **Headlines Desktop**: 16-32px
- **Bold Weights**: 700-900 for headlines

### Spacing
- **Mobile Padding**: 12px (0.75rem)
- **Desktop Padding**: 24px (1.5rem)
- **Gap Mobile**: 12-16px
- **Gap Desktop**: 24px

### Breakpoints
- **Mobile**: < 640px (sm)
- **Tablet**: 640px - 1024px (sm-lg)
- **Desktop**: > 1024px (lg)
- **Wide**: > 1280px (xl)

## 🛠️ Key Components

### ArticleListItem
- Horizontal card layout
- Conditional trending/quiz badges
- Responsive image sizing
- Category and read time metadata
- Hover state with background change

### ArticleListView
- Displays articles in vertical list
- Load more button with loading state
- Supports 10 items per page
- End-of-content message
- Divider lines between items

### TrendingSidebar
- 5 ranked trending items
- Numbered badges (1-5)
- Compact horizontal layout
- Sticky positioning on desktop
- Gradient header design

## 📱 Mobile-First Approach

**Mobile (< 640px)**
- Single column layout
- 96x96px thumbnails
- Compact spacing (12px)
- Hidden descriptions
- Sidebar below content

**Tablet (640-1024px)**
- Single column maintained
- 128x128px thumbnails
- Medium spacing (16px)
- Partial descriptions

**Desktop (> 1024px)**
- Two column layout (content + sidebar)
- 160x112px thumbnails
- Full spacing (24px)
- Full descriptions
- Sticky sidebar

## 🔄 Infinite Scroll

- Initial load: 10 articles
- Load more: +10 articles per click
- Loading state with spinner
- End message when all content shown
- Smooth scroll to new content

## 🎯 Content Organization

### 20 Articles
- Trending: 6 articles
- Featured: 2 articles
- Multiple categories: Food, Entertainment, Tech, Travel, etc.
- Varying content lengths

### 4 Quizzes
- Personality quizzes
- Knowledge tests
- Special visual treatment
- Quiz badge indicator

## ⚡ Performance

- Lazy image loading
- Progressive content loading
- Efficient list rendering
- CSS transitions (no JS animations)
- Optimized for 60fps scrolling

## 🎨 UI/UX Features

- **Visual Hierarchy**: Clear distinction between trending/regular content
- **Scannable Layout**: Easy to browse through list
- **Touch-Friendly**: Large tap targets on mobile
- **Loading States**: Visual feedback during content load
- **Empty States**: Friendly messages when no content
- **Hover Effects**: Visual feedback on all interactive elements

## 📋 Page Layouts

### Home Page
- Main content list (left/center)
- Trending sidebar (right)
- Load more button
- Mobile: Sidebar moves below

### Category Page
- Category header with count
- Filtered article list
- Same sidebar layout
- Empty state for no results

### Article Page
- Full article content
- No author info (self-published)
- Trending sidebar
- Share button
- Tag system

## 🚫 Removed Features
- Footer component (removed for cleaner UX)
- Author avatars and names (self-published content)
- Grid view (replaced with list view)
- Hero section (cleaner feed)

## 🔧 Technologies

- React 18.3.1
- TypeScript
- React Router 7
- Tailwind CSS 4
- Lucide Icons
- Vite

## 📊 Content Stats

- 20 total articles
- 4 interactive quizzes
- 10 categories
- 6 trending items
- 5 authors (for variety)

---

**Built with ❤️ using modern web technologies**
