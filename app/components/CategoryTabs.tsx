'use client';

import { useState } from 'react';

export default function CategoryTabs({ onCategoryChange }: { onCategoryChange: (category: string) => void }) {
  const [active, setActive] = useState('All');
  const categories = ['All', 'Tech', 'Design', 'Productivity', 'Career'];

  return (
    <div className="flex justify-center gap-4 mb-8">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => {
            setActive(cat);
            onCategoryChange(cat);
          }}
          className={`px-4 py-2 rounded-full border transition ${
            active === cat
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
