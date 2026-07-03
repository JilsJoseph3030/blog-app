'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import Link from 'next/link';

export default function CreatePostPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: 'Tech',
    author: '',
    image: '',
  });

  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // useMutation to submit the new post to mockapi
  const mutation = useMutation({
    mutationFn: async (newPost: typeof formData) => {
      const payload = {
        ...newPost,
        createdAt: Math.floor(Date.now() / 1000),
        image: newPost.image || `https://picsum.photos/seed/${encodeURIComponent(newPost.title || 'default')}/800/600`,
      };
      const { data } = await axios.post('https://6a47721eabfcbaade11870a5.mockapi.io/posts', payload);
      return data;
    },
    onSuccess: () => {
      setNotification({ type: 'success', message: '🎉 Post created successfully! Redirecting to home page...' });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      setTimeout(() => {
        router.push('/');
      }, 2000);
    },
    onError: (error) => {
      console.error(error);
      setNotification({ type: 'error', message: '❌ Failed to save post. Please try again.' });
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.excerpt.trim() || !formData.content.trim() || !formData.author.trim()) {
      setNotification({ type: 'error', message: '⚠️ Please fill out all required fields.' });
      return;
    }
    mutation.mutate(formData);
  };

  const handleRandomImage = () => {
    const fallbackUrls = [
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=80',
    ];
    const pickedUrl = fallbackUrls[Math.floor(Math.random() * fallbackUrls.length)] + `&sig=${Math.floor(Math.random() * 1000)}`;
    setFormData((prev) => ({ ...prev, image: pickedUrl }));
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      {/* Breadcrumb navigation */}
      <nav className="flex gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500 mb-6 uppercase tracking-wider">
        <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
        <span>/</span>
        <span className="text-slate-600 dark:text-slate-350">Create Post</span>
      </nav>

      {/* Page Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Create a New Post</h1>
        <p className="text-slate-550 dark:text-slate-400 mt-1.5 text-sm">
          Publish your ideas, stories, and findings to the Oronium Blog.
        </p>
      </div>

      {/* Notification toast */}
      {notification && (
        <div
          className={`p-4 mb-6 rounded-2xl border text-sm font-semibold shadow-sm animate-in fade-in slide-in-from-top-1 duration-300 ${
            notification.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-500/20'
              : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-100 dark:border-rose-500/20'
          }`}
        >
          {notification.message}
        </div>
      )}

      {/* Creation Form */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
        <div className="grid sm:grid-cols-2 gap-6">
          {/* Author Name */}
          <div className="flex flex-col gap-2">
            <label htmlFor="author" className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              Author Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              id="author"
              name="author"
              placeholder="e.g. Sarah Jenkins"
              required
              className="px-4 py-3 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:text-white transition-all shadow-sm"
              value={formData.author}
              onChange={handleChange}
            />
          </div>

          {/* Category */}
          <div className="flex flex-col gap-2">
            <label htmlFor="category" className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              Category
            </label>
            <select
              id="category"
              name="category"
              className="px-4 py-3 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:text-white transition-all shadow-sm cursor-pointer"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="Tech">Tech</option>
              <option value="Design">Design</option>
              <option value="Productivity">Productivity</option>
              <option value="Career">Career</option>
              <option value="Lifestyle">Lifestyle</option>
            </select>
          </div>
        </div>

        {/* Title */}
        <div className="flex flex-col gap-2">
          <label htmlFor="title" className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            Article Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            placeholder="e.g. Master Flexbox & Grid inside 10 minutes"
            required
            className="px-4 py-3 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:text-white transition-all shadow-sm"
            value={formData.title}
            onChange={handleChange}
          />
        </div>

        {/* Excerpt */}
        <div className="flex flex-col gap-2">
          <label htmlFor="excerpt" className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            Short Description <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            id="excerpt"
            name="excerpt"
            placeholder="e.g. A quick guide summarizing practical layouts using modern CSS Flexbox and Grid..."
            required
            className="px-4 py-3 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:text-white transition-all shadow-sm"
            value={formData.excerpt}
            onChange={handleChange}
          />
        </div>

        {/* Image URL */}
        <div className="flex flex-col gap-2">
          <label htmlFor="image" className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex justify-between">
            <span>Cover Image URL (Optional)</span>
            <button
              type="button"
              onClick={handleRandomImage}
              className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              🎨 Auto-Generate Image
            </button>
          </label>
          <input
            type="url"
            id="image"
            name="image"
            placeholder="e.g. https://images.unsplash.com/photo-..."
            className="px-4 py-3 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:text-white transition-all shadow-sm"
            value={formData.image}
            onChange={handleChange}
          />
          {formData.image && (
            <div className="mt-2 w-full h-36 relative overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-950">
              <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex flex-col gap-2">
          <label htmlFor="content" className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            Article Body <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="content"
            name="content"
            rows={8}
            placeholder="Type your markdown content or raw article body here..."
            required
            className="px-4 py-3 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:text-white transition-all shadow-sm resize-y"
            value={formData.content}
            onChange={handleChange}
          />
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-4 border-t border-slate-100 dark:border-slate-800/80 pt-6 mt-2">
          <Link
            href="/"
            className="px-5 py-3 text-sm font-semibold border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={mutation.isPending}
            className={`px-6 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 rounded-xl shadow-md transition-all active:scale-98 cursor-pointer flex items-center gap-2 ${
              mutation.isPending ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {mutation.isPending ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Saving...
              </>
            ) : (
              'Publish Article'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
