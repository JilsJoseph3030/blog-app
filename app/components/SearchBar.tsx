'use client';

import { useState } from 'react';
import Link from 'next/link';
import CategoryTabs from './CategoryTabs';

export default function SearchBar({ posts }: { posts: any[] }) {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  // Filtering only happens when user clicks "Search"
  const filteredPosts = posts.filter((post) => {
    const matchesSearch = post.title.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === 'All' || post.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      {/* Search Bar */}
      <div className="flex gap-2 mb-8">
        <div className="flex items-center flex-1 border rounded-lg shadow-sm bg-white dark:bg-gray-800">
          <span className="px-3 text-gray-500">🔍</span>
          <input
            type="text"
            placeholder="Search posts..."
            className="flex-1 p-3 rounded-r-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              onClick={() => { setSearch(''); setQuery(''); }}
              className="px-3 text-gray-500 hover:text-red-500"
            >
              ✖
            </button>
          )}
        </div>
        <button
          onClick={() => setQuery(search)} 
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Search
        </button>
      </div>

      {/* Category Tabs */}
      <CategoryTabs onCategoryChange={setCategory} />

      {/* Post Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPosts.map((post) => (
          <Link key={post.id} href={`/posts/${post.id}`}>
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg overflow-hidden transform hover:scale-105 hover:shadow-xl transition">
              <img src={post.image} alt={post.title} className="w-full h-48 object-cover" />
              <div className="p-4">
                <h2 className="text-xl font-semibold mb-2">{post.title}</h2>
                <p className="text-gray-600 dark:text-gray-300 line-clamp-2">{post.excerpt}</p>
                <button className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                  Read More →
                </button>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
