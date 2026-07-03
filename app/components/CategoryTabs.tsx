'use client';

import { useState } from 'react';

export default function CategoryTabs({ onCategoryChange }: { onCategoryChange: (category: string) => void }) {
  const [active, setActive] = useState('All');
  const categories = ['All', 'Tech', 'Design', 'Productivity', 'Career', 'Lifestyle'];

  return (
    <div className="w-full flex items-center justify-start sm:justify-center overflow-x-auto pb-4 mb-10 scrollbar-none gap-2.5 px-2">
      <div className="flex gap-2 p-1.5 bg-slate-100 dark:bg-slate-900/50 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 shrink-0">
        {categories.map((cat) => {
          const isActive = active === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                setActive(cat);
                onCategoryChange(cat);
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all duration-300 cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-slate-700/50 scale-105'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}

