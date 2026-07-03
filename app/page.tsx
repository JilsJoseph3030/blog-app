import { QueryClient, dehydrate, HydrationBoundary } from '@tanstack/react-query';
import SearchBar from './components/SearchBar';
import axios from 'axios';

async function getPosts() {
  const { data } = await axios.get('https://6a47721eabfcbaade11870a5.mockapi.io/posts');
  return data;
}

export default async function HomePage() {
  const queryClient = new QueryClient();

  // Prefetch posts data on the server (SSR)
  await queryClient.prefetchQuery({
    queryKey: ['posts'],
    queryFn: getPosts,
  });

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      {/* Premium Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 dark:from-slate-950 dark:via-indigo-950 dark:to-slate-950 text-white py-16 px-8 md:px-12 text-center md:text-left md:flex md:items-center md:justify-between mb-12 shadow-xl border border-slate-800/80">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.15),transparent_40%)]" />
        <div className="relative z-10 md:max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 dark:bg-indigo-400/10 border border-indigo-500/20 dark:border-indigo-400/20 rounded-full text-xs font-semibold text-indigo-300 tracking-wider uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
            Welcome to Oronium Blog
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 bg-gradient-to-r from-white via-indigo-100 to-slate-300 bg-clip-text text-transparent">
            Insights, Stories & Ideas
          </h1>
          <p className="text-lg text-slate-300 font-medium">
            Explore articles about cutting-edge tech, elegant designs, developer workflows, and career growth.
          </p>
        </div>
        <div className="hidden lg:block relative w-64 h-64">
          {/* Abstract graphic elements */}
          <div className="absolute top-4 left-4 w-48 h-48 bg-indigo-500 rounded-full mix-blend-screen filter blur-2xl opacity-15 animate-pulse" />
          <div className="absolute bottom-4 right-4 w-48 h-48 bg-purple-500 rounded-full mix-blend-screen filter blur-2xl opacity-15 animate-pulse" />
        </div>
      </section>

      {/* HydrationBoundary delivers hydrated query client state */}
      <HydrationBoundary state={dehydrate(queryClient)}>
        <SearchBar />
      </HydrationBoundary>
    </main>
  );
}

