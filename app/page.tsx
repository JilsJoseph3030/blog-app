import Link from 'next/link';
import SearchBar from './components/SearchBar'; // 👈 import client component

export default async function HomePage() {
  // Fetch posts on the server (SSR)
  const res = await fetch('https://6a47721eabfcbaade11870a5.mockapi.io/posts', {
    cache: 'no-store', // ensures fresh data each request
  });
  const posts = await res.json();

  return (
    <main className="max-w-6xl mx-auto p-6">
      {/* Hero Section */}
      <section className="bg-blue-600 text-white py-16 text-center rounded-lg mb-8 shadow-lg">
        <h1 className="text-4xl font-bold mb-4">Welcome to My Blog</h1>
        <p className="text-lg">Insights, Stories, and Ideas</p>
      </section>

      {/* Search Bar + Post Cards */}
      <SearchBar posts={posts} />
    </main>
  );
}
