import './globals.css';
import { ReactNode } from 'react';
import Providers from './providers';
import Navbar from './components/Navbar';

export const metadata = {
  title: 'Modern Blog App',
  description: 'A Next.js blog with SSR and React Query',
  openGraph: {
    title: 'Modern Blog App',
    description: 'Insights, Stories, and Ideas — built with Next.js',
    url: 'https://your-deployed-blog.com', // replace with your actual domain
    siteName: 'Modern Blog',
    images: [
      {
        url: 'https://your-deployed-blog.com/og-image.png', // add a preview image
        width: 1200,
        height: 630,
        alt: 'Modern Blog Preview',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Modern Blog App',
    description: 'Insights, Stories, and Ideas — built with Next.js',
    images: ['https://your-deployed-blog.com/og-image.png'],
    creator: '@yourTwitterHandle', // optional
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        <Navbar />
        <Providers>{children}</Providers>

        {/* Footer */}
        <footer className="bg-gray-100 dark:bg-gray-900 text-center py-6 mt-12">
          <p className="text-gray-600 dark:text-gray-400">
            © {new Date().getFullYear()} Modern Blog. All rights reserved.
          </p>
          <div className="flex justify-center gap-4 mt-2">
            <a href="https://twitter.com" target="_blank" className="hover:text-blue-500">Twitter</a>
            <a href="https://github.com" target="_blank" className="hover:text-gray-700">GitHub</a>
            <a href="https://linkedin.com" target="_blank" className="hover:text-blue-700">LinkedIn</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
