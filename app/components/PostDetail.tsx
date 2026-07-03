'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import Link from 'next/link';

interface Comment {
  id: string;
  name: string;
  text: string;
  date: string;
}

const categories = ['Tech', 'Design', 'Productivity', 'Career', 'Lifestyle'];

const categoryStyles: Record<string, string> = {
  Tech: 'bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20',
  Design: 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
  Productivity: 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
  Career: 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
  Lifestyle: 'bg-cyan-50 text-cyan-700 border-cyan-100 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20',
};

const mapCategory = (rawCat: string) => {
  const match = rawCat?.match(/category\s*(\d+)/i);
  if (match) {
    const num = parseInt(match[1], 10);
    return categories[(num - 1) % categories.length];
  }
  if (categories.includes(rawCat)) return rawCat;
  return 'Tech';
};

const formatDate = (rawDate: any) => {
  if (!rawDate) return 'Recently';
  const d = typeof rawDate === 'number' ? new Date(rawDate * 1000) : new Date(rawDate);
  if (isNaN(d.getTime())) return 'Recently';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
};

const getReadingTime = (content: string) => {
  const words = content?.split(/\s+/).length || 100;
  return Math.max(2, Math.ceil(words / 200));
};

export default function PostDetail({ id }: { id: string }) {
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentForm, setCommentForm] = useState({ name: '', text: '' });
  const [commentError, setCommentError] = useState('');
  const [commentSuccess, setCommentSuccess] = useState('');
  const [shareCopied, setShareCopied] = useState(false);

  // 1. Fetch current post (hydrated from SSR prefetch)
  const { data: post, isLoading } = useQuery<any>({
    queryKey: ['post', id],
    queryFn: async () => {
      const { data } = await axios.get(`https://6a47721eabfcbaade11870a5.mockapi.io/posts/${id}`);
      return data;
    },
  });

  // 2. Fetch all posts to get related articles (hydrated from SSR prefetch)
  const { data: allPosts = [] } = useQuery<any[]>({
    queryKey: ['posts'],
    queryFn: async () => {
      const { data } = await axios.get('https://6a47721eabfcbaade11870a5.mockapi.io/posts');
      return data;
    },
    enabled: !!post,
  });

  // Load comments & bookmarks
  useEffect(() => {
    // Bookmarks
    const storedB = localStorage.getItem('blog_bookmarks');
    if (storedB) {
      try { setBookmarks(JSON.parse(storedB)); } catch (e) { console.error(e); }
    }

    // Comments
    const storedC = localStorage.getItem(`blog_comments_${id}`);
    if (storedC) {
      try { setComments(JSON.parse(storedC)); } catch (e) { console.error(e); }
    }
  }, [id]);

  const toggleBookmark = () => {
    let updated;
    if (bookmarks.includes(id)) {
      updated = bookmarks.filter((bId) => bId !== id);
    } else {
      updated = [...bookmarks, id];
    }
    setBookmarks(updated);
    localStorage.setItem('blog_bookmarks', JSON.stringify(updated));
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError('');
    setCommentSuccess('');

    if (!commentForm.name.trim() || !commentForm.text.trim()) {
      setCommentError('Please fill out both Name and Comment fields.');
      return;
    }

    const newComment: Comment = {
      id: Date.now().toString(),
      name: commentForm.name.trim(),
      text: commentForm.text.trim(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    };

    const updated = [newComment, ...comments];
    setComments(updated);
    localStorage.setItem(`blog_comments_${id}`, JSON.stringify(updated));
    setCommentForm({ name: '', text: '' });
    setCommentSuccess('Comment added successfully!');
    setTimeout(() => setCommentSuccess(''), 3000);
  };

  const handleShareCopy = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 animate-pulse">
        <div className="h-4 w-1/4 rounded bg-slate-200 dark:bg-slate-800 mb-6" />
        <div className="h-10 w-3/4 rounded bg-slate-200 dark:bg-slate-800 mb-4" />
        <div className="h-6 w-1/3 rounded bg-slate-200 dark:bg-slate-800 mb-8" />
        <div className="w-full h-80 rounded-3xl bg-slate-200 dark:bg-slate-800 mb-8" />
        <div className="space-y-4">
          <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-6">
        <span className="text-4xl">🔎</span>
        <h2 className="text-xl font-bold mt-4 text-slate-800 dark:text-slate-200">Article not found</h2>
        <p className="text-slate-500 mt-2 mb-6">The article you are looking for does not exist or has been removed.</p>
        <Link href="/" className="px-6 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-2xl shadow-md transition">
          Back to Homepage
        </Link>
      </div>
    );
  }

  // Related posts: same category, different ID
  const currentCategory = mapCategory(post.category);
  const related = allPosts
    .map((p) => ({ ...p, mappedCategory: mapCategory(p.category) }))
    .filter((p) => p.mappedCategory === currentCategory && p.id !== id)
    .slice(0, 3);

  const isBookmarked = bookmarks.includes(id);
  const tagStyleClass = categoryStyles[currentCategory] || 'bg-slate-50 text-slate-700 border-slate-200';
  const readingTime = getReadingTime(post.content || '');
  const displayDate = formatDate(post.createdAt);

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      {/* Back Button & Bookmarks Top Bar */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-2 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors cursor-pointer"
        >
          <span>←</span> Back to Homepage
        </button>
        
        {/* Bookmark Action */}
        <button
          onClick={toggleBookmark}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl border transition-all duration-200 cursor-pointer shadow-sm ${
            isBookmarked
              ? 'bg-amber-500/10 text-amber-600 border-amber-500/30'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <svg
            className={`w-4 h-4 ${isBookmarked ? 'text-amber-500 fill-amber-500' : 'text-slate-450 dark:text-slate-500'}`}
            fill={isBookmarked ? 'currentColor' : 'none'}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
          {isBookmarked ? 'Saved' : 'Save Article'}
        </button>
      </div>

      {/* Article Header */}
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border shadow-sm ${tagStyleClass}`}>
            {currentCategory}
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">{readingTime} min read</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight tracking-tight mb-6">
          {post.title}
        </h1>
        
        {/* Author / Date Details */}
        <div className="flex items-center gap-3 border-b border-slate-200/60 dark:border-slate-800/60 pb-6">
          <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-slate-850 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 text-sm uppercase">
            {post.author ? post.author.slice(0, 2) : 'A'}
          </div>
          <div>
            <div className="text-sm font-bold text-slate-800 dark:text-slate-200">{post.author || 'Anonymous'}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Published on {displayDate}</div>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      <section className="mb-10 w-full aspect-video sm:h-[400px] sm:aspect-auto relative overflow-hidden rounded-3xl bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-850 shadow-md">
        <img
          src={post.image || 'https://picsum.photos/seed/placeholder/1200/800'}
          alt={post.title}
          className="w-full h-full object-cover"
        />
      </section>

      {/* Content and Share layout */}
      <div className="grid md:grid-cols-[1fr_64px] gap-8 border-b border-slate-200/60 dark:border-slate-800/60 pb-12 mb-12">
        {/* Prose text content */}
        <article className="prose prose-slate dark:prose-invert lg:prose-lg max-w-none text-slate-700 dark:text-slate-350 leading-relaxed font-sans">
          {post.content ? (
            post.content.split('\n\n').map((paragraph: string, i: number) => (
              <p key={i} className="mb-4 text-justify">
                {paragraph}
              </p>
            ))
          ) : (
            <p>No content available.</p>
          )}
        </article>

        {/* Floating social sharing toolbar (Desktop) */}
        <div className="flex md:flex-col items-center justify-start gap-3 shrink-0">
          <span className="hidden md:block text-[10px] font-bold uppercase tracking-wider text-slate-450 mb-2">Share</span>
          
          {/* Copy Link */}
          <button
            onClick={handleShareCopy}
            className={`p-2.5 rounded-xl border transition shadow-sm cursor-pointer ${
              shareCopied
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
            title="Copy Link"
          >
            {shareCopied ? (
              <span className="text-xs font-semibold px-0.5">Copied</span>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 10.742l4.63-2.315m0 0a3 3 0 10-2.227-2.23m2.227 2.23A3 3 0 0017 13.714m-5.316-2.972a3 3 0 11-4.03-3.79" />
              </svg>
            )}
          </button>

          {/* Twitter / X */}
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${typeof window !== 'undefined' ? encodeURIComponent(window.location.href) : ''}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition shadow-sm cursor-pointer"
            title="Share on Twitter"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>

          {/* LinkedIn */}
          <a
            href={`https://www.linkedin.com/shareArticle?mini=true&url=${typeof window !== 'undefined' ? encodeURIComponent(window.location.href) : ''}&title=${encodeURIComponent(post.title)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition shadow-sm cursor-pointer"
            title="Share on LinkedIn"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
            </svg>
          </a>
        </div>
      </div>

      {/* Interactive Comments Section */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
          <span>💬</span> Comments ({comments.length})
        </h2>

        {/* Add comment form */}
        <form onSubmit={handleCommentSubmit} className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-5 mb-8 flex flex-col gap-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Join the discussion</h3>
          
          {commentError && <p className="text-xs text-rose-500 font-semibold">{commentError}</p>}
          {commentSuccess && <p className="text-xs text-emerald-500 font-semibold">{commentSuccess}</p>}

          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Your Name"
              className="px-4 py-2.5 text-sm border border-slate-250 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-slate-850 dark:text-slate-100"
              value={commentForm.name}
              onChange={(e) => setCommentForm({ ...commentForm, name: e.target.value })}
            />
          </div>
          <textarea
            placeholder="Type your comment here..."
            rows={4}
            className="px-4 py-2.5 text-sm border border-slate-250 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-slate-850 dark:text-slate-100 resize-y"
            value={commentForm.text}
            onChange={(e) => setCommentForm({ ...commentForm, text: e.target.value })}
          />
          <button
            type="submit"
            className="self-end px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
          >
            Submit Comment
          </button>
        </form>

        {/* Render comments list */}
        {comments.length === 0 ? (
          <p className="text-sm text-slate-450 dark:text-slate-500 italic">No comments yet. Be the first to share your thoughts!</p>
        ) : (
          <div className="flex flex-col gap-4">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-5 shadow-sm flex gap-3 animate-in fade-in duration-200"
              >
                {/* Initials icon */}
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-850 flex items-center justify-center text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase shrink-0">
                  {comment.name.slice(0, 2)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{comment.name}</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">{comment.date}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-350 text-sm leading-relaxed whitespace-pre-wrap">{comment.text}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Posts Grid */}
      {related.length > 0 && (
        <section className="border-t border-slate-200/60 dark:border-slate-800/60 pt-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Related Articles</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {related.map((p) => {
              const relStyleClass = categoryStyles[p.mappedCategory] || 'bg-slate-50 text-slate-700 border-slate-250';
              return (
                <Link
                  key={p.id}
                  href={`/posts/${p.id}`}
                  className="group bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 hover:border-indigo-500/20 dark:hover:border-indigo-400/20 rounded-2xl overflow-hidden hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
                >
                  <div className="relative w-full h-32 overflow-hidden bg-slate-100 dark:bg-slate-950">
                    <img
                      src={p.image || 'https://picsum.photos/seed/placeholder/600/400'}
                      alt={p.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md border shadow-sm ${relStyleClass}`}>
                        {p.mappedCategory}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 flex-grow flex flex-col justify-between">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 mb-2 leading-snug">
                      {p.title}
                    </h3>
                    <span className="text-[10px] font-bold text-indigo-650 dark:text-indigo-400 flex items-center gap-0.5 group-hover:gap-1.5 transition-all mt-auto pt-2">
                      Read Article <span>→</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
