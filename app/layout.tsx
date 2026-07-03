import './globals.css';
import { ReactNode } from 'react';
import Providers from './providers';
import Navbar from './components/Navbar';
import { Plus_Jakarta_Sans } from 'next/font/google';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
});

export const metadata = {
  title: 'Oronium Blog — Insights & Stories',
  description: 'A Next.js developer blog built with SSR, TanStack React Query, and Tailwind CSS.',
  openGraph: {
    title: 'Oronium Blog — Insights & Stories',
    description: 'Explore the latest in tech, design, productivity, and career development.',
    url: 'https://oronium-blog-example.com',
    siteName: 'Oronium Blog',
    images: [
      {
        url: 'https://oronium-blog-example.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Oronium Blog Preview',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Oronium Blog — Insights & Stories',
    description: 'Explore the latest in tech, design, productivity, and career development.',
    images: ['https://oronium-blog-example.com/og-image.png'],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={plusJakartaSans.variable}>
      <body className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen flex flex-col antialiased">
        <Navbar />
        <main className="flex-grow">
          <Providers>{children}</Providers>
        </main>

        {/* Premium Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 py-12 mt-20">
          <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">Subscribe to our newsletter</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Get the latest articles, resources, and updates delivered straight to your inbox.</p>
            </div>
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="Enter your email address" 
                className="flex-1 px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 shadow-sm" 
              />
              <button className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 rounded-xl shadow-md transition">Subscribe</button>
            </div>
          </div>
          <div className="max-w-6xl mx-auto px-6 border-t border-slate-200/50 dark:border-slate-800/60 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-slate-400 dark:text-slate-500">
              © {new Date().getFullYear()} Oronium Blog. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-slate-500 dark:text-slate-400">
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Twitter</a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">GitHub</a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">LinkedIn</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

