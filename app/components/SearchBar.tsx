'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import CategoryTabs from './CategoryTabs';

const categories = ['Tech', 'Design', 'Productivity', 'Career', 'Lifestyle'];

const categoryStyles: Record<string, string> = {
  Tech: 'bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20',
  Design: 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
  Productivity: 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
  Career: 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
  Lifestyle: 'bg-cyan-50 text-cyan-700 border-cyan-100 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20',
};

// Deterministic category mapping
const mapCategory = (rawCat: string) => {
  const match = rawCat?.match(/category\s*(\d+)/i);
  if (match) {
    const num = parseInt(match[1], 10);
    return categories[(num - 1) % categories.length];
  }
  if (categories.includes(rawCat)) return rawCat;
  return 'Tech';
};

// Format date helper
const formatDate = (rawDate: any) => {
  if (!rawDate) return 'Recently';
  const d = typeof rawDate === 'number' ? new Date(rawDate * 1000) : new Date(rawDate);
  // Check validity
  if (isNaN(d.getTime())) return 'Recently';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// Calculate reading time
const getReadingTime = (content: string) => {
  const words = content?.split(/\s+/).length || 100;
  return Math.max(2, Math.ceil(words / 200));
};

export default function SearchBar() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  // React Query: Fetches posts (hydrated from SSR prefetch)
  const { data: posts = [], isLoading } = useQuery<any[]>({
    queryKey: ['posts'],
    queryFn: async () => {
      const { data } = await axios.get('https://6a47721eabfcbaade11870a5.mockapi.io/posts');
      return data;
    },
  });

  // Sync bookmarks from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('blog_bookmarks');
    if (stored) {
      try {
        setBookmarks(JSON.parse(stored));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to the details page
    e.stopPropagation();
    let updated;
    if (bookmarks.includes(id)) {
      updated = bookmarks.filter((bId) => bId !== id);
    } else {
      updated = [...bookmarks, id];
    }
    setBookmarks(updated);
    localStorage.setItem('blog_bookmarks', JSON.stringify(updated));
  };

  // Map categories and filter/sort posts
  const processedPosts = posts.map((post) => ({
    ...post,
    mappedCategory: mapCategory(post.category),
    readingTime: getReadingTime(post.content || ''),
    formattedDate: formatDate(post.createdAt),
  }));

  const filteredPosts = processedPosts.filter((post) => {
    const matchesSearch = post.title.toLowerCase().includes(query.toLowerCase()) || 
                          post.excerpt?.toLowerCase().includes(query.toLowerCase()) ||
                          post.author?.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === 'All' || post.mappedCategory === category;
    const matchesBookmark = !showBookmarksOnly || bookmarks.includes(post.id);
    return matchesSearch && matchesCategory && matchesBookmark;
  });

  // Sort posts
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    const timeA = typeof a.createdAt === 'number' ? a.createdAt * 1000 : new Date(a.createdAt).getTime();
    const timeB = typeof b.createdAt === 'number' ? b.createdAt * 1000 : new Date(b.createdAt).getTime();

    if (sortBy === 'newest') return timeB - timeA;
    if (sortBy === 'oldest') return timeA - timeB;
    if (sortBy === 'alphabetical') return a.title.localeCompare(b.title);
    return 0;
  });

  return (
    <div className="w-full">
      {/* Filters & Search controls */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        {/* Search input */}
        <div className="flex items-center flex-1 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm bg-white dark:bg-slate-900 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500 overflow-hidden transition-all duration-300">
          <span className="pl-4 text-slate-400 text-lg">🔍</span>
          <input
            type="text"
            placeholder="Search by title, description, or author..."
            className="flex-1 p-3.5 text-sm text-slate-800 dark:text-slate-200 bg-transparent border-0 outline-none focus:ring-0"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setQuery(search);
            }}
          />
          {search && (
            <button
              onClick={() => {
                setSearch('');
                setQuery('');
              }}
              className="pr-4 text-slate-400 hover:text-rose-500 transition-colors"
              aria-label="Clear Search"
            >
              ✖
            </button>
          )}
        </div>

        {/* Buttons and Selectors */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setQuery(search)}
            className="px-6 py-3.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 rounded-2xl shadow-md transition-all duration-200 cursor-pointer active:scale-95 shrink-0"
          >
            Search
          </button>

          {/* Bookmarks Toggle */}
          <button
            onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
            className={`px-4 py-3.5 text-sm font-semibold border rounded-2xl flex items-center gap-2 transition-all duration-200 cursor-pointer ${
              showBookmarksOnly
                ? 'bg-amber-500/10 text-amber-600 border-amber-500/30'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <svg
              className={`w-4 h-4 ${showBookmarksOnly ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`}
              fill={showBookmarksOnly ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
            Bookmarks ({bookmarks.length})
          </button>

          {/* Sort Selector */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-3.5 text-sm font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500/30 shadow-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="alphabetical">Title A-Z</option>
          </select>
        </div>
      </div>

      {/* Category Tabs */}
      <CategoryTabs onCategoryChange={setCategory} />

      {/* Loading Skeletons */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="border border-slate-100 dark:border-slate-800/80 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
              <div className="w-full h-48 animate-shimmer" />
              <div className="p-5 flex flex-col gap-3">
                <div className="h-4 w-1/4 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-6 w-3/4 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="flex justify-between items-center mt-3">
                  <div className="h-8 w-1/3 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
                  <div className="h-6 w-6 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : sortedPosts.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-8 shadow-sm">
          <span className="text-4xl">📭</span>
          <h3 className="text-lg font-bold mt-4 text-slate-800 dark:text-slate-200">No blog posts found</h3>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm max-w-md mx-auto">
            Try adjusting your keywords, switching the category filters, or disabling the bookmarks-only toggle.
          </p>
        </div>
      ) : (
        /* Blog Post Cards Grid */
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedPosts.map((post) => {
            const isBookmarked = bookmarks.includes(post.id);
            const styleClass = categoryStyles[post.mappedCategory] || 'bg-slate-50 text-slate-700';

            return (
              <article
                key={post.id}
                className="group relative flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 hover:border-indigo-500/20 dark:hover:border-indigo-400/20 rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300"
              >
                <Link href={`/posts/${post.id}`} className="flex-1 flex flex-col">
                  {/* Image container */}
                  <div className="relative w-full h-48 overflow-hidden bg-slate-100 dark:bg-slate-950">
                    <img
                      src={post.image || 'https://picsum.photos/seed/placeholder/800/600'}
                      alt={post.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 to-transparent" />
                    
                    {/* Category tag & Bookmarks button over image */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border shadow-sm pointer-events-auto ${styleClass}`}>
                        {post.mappedCategory}
                      </span>
                      <button
                        onClick={(e) => toggleBookmark(post.id, e)}
                        className="p-1.5 rounded-lg bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-950 backdrop-blur-sm shadow-md transition-all cursor-pointer pointer-events-auto active:scale-90"
                        aria-label={isBookmarked ? 'Remove Bookmark' : 'Add Bookmark'}
                      >
                        <svg
                          className={`w-4 h-4 ${isBookmarked ? 'text-amber-500 fill-amber-500' : 'text-slate-600 dark:text-slate-400'}`}
                          fill={isBookmarked ? 'currentColor' : 'none'}
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Meta info */}
                      <div className="flex items-center gap-3 text-xs text-slate-450 dark:text-slate-400 mb-2.5 font-medium">
                        <span>{post.formattedDate}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                        <span>{post.readingTime} min read</span>
                      </div>
                      
                      {/* Title */}
                      <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-200 line-clamp-2 mb-2 leading-snug">
                        {post.title}
                      </h2>

                      {/* Excerpt */}
                      <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-3 leading-relaxed mb-4">
                        {post.excerpt}
                      </p>
                    </div>

                    {/* Author & Read More Row */}
                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-4 mt-auto">
                      <div className="flex items-center gap-2">
                        {/* Author initial avatar */}
                        <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-350 uppercase">
                          {post.author ? post.author.slice(0, 2) : 'A'}
                        </div>
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {post.author || 'Anonymous'}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 group-hover:gap-1.5 transition-all">
                        Read Article
                        <span className="text-[10px]">→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

