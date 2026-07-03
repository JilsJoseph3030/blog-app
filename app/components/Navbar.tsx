'use client';

import Link from 'next/link';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  return (
    <nav className="flex justify-between items-center px-6 py-4 bg-white dark:bg-gray-900 shadow-md">
      {/* Logo / Blog Name */}
      <Link href="/" className="text-2xl font-bold text-blue-600">
        My Blog
      </Link>

      {/* Navigation Links */}
      <div className="flex gap-6 items-center">
        <Link href="/" className="hover:text-blue-500">Home</Link>
        <Link href="/posts/create" className="hover:text-blue-500">Create</Link>
        {/* Dark/Light Theme Toggle */}
        <ThemeToggle />
      </div>
    </nav>
  );
}
