import { QueryClient, dehydrate, HydrationBoundary } from '@tanstack/react-query';
import PostDetail from '../../components/PostDetail';
import axios from 'axios';
import { Metadata } from 'next';

type Props = {
  params: Promise<{ id: string }>;
};

// Dynamic SEO metadata generation on the server
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const { data: post } = await axios.get(
      `https://6a47721eabfcbaade11870a5.mockapi.io/posts/${id}`
    );
    return {
      title: `${post.title} — Oronium Blog`,
      description: post.excerpt || post.content?.slice(0, 160) || 'Blog article details.',
      openGraph: {
        title: post.title,
        description: post.excerpt || post.content?.slice(0, 160) || 'Blog article details.',
        images: [{ url: post.image }],
        type: 'article',
        publishedTime: typeof post.createdAt === 'number' ? new Date(post.createdAt * 1000).toISOString() : post.createdAt,
        authors: [post.author || 'Anonymous'],
      },
    };
  } catch (error) {
    console.error('Error generating metadata:', error);
    return {
      title: 'Article Not Found — Oronium Blog',
      description: 'The requested blog article could not be found.',
    };
  }
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;
  const queryClient = new QueryClient();

  // Prefetch current post details on the server
  await queryClient.prefetchQuery({
    queryKey: ['post', id],
    queryFn: async () => {
      const { data } = await axios.get(
        `https://6a47721eabfcbaade11870a5.mockapi.io/posts/${id}`
      );
      return data;
    },
  });

  // Prefetch posts list (used on client to display related posts)
  await queryClient.prefetchQuery({
    queryKey: ['posts'],
    queryFn: async () => {
      const { data } = await axios.get('https://6a47721eabfcbaade11870a5.mockapi.io/posts');
      return data;
    },
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostDetail id={id} />
    </HydrationBoundary>
  );
}

