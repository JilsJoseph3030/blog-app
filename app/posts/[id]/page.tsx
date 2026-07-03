'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export default function PostPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const { data: post, isLoading } = useQuery({
    queryKey: ['post', id],
    queryFn: async () => {
      const { data } = await axios.get(
        `https://6a47721eabfcbaade11870a5.mockapi.io/posts/${id}`
      );
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) return <p className="text-center mt-10">Loading post...</p>;
  if (!post) return <p className="text-center mt-10">Post not found.</p>;

  return (
    <article className="prose lg:prose-xl mx-auto p-6">
      <img
        src={post.image}
        alt={post.title}
        className="w-full h-72 object-cover rounded-lg mb-6 shadow-md"
      />
      <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
      <p className="text-gray-700 dark:text-gray-300">{post.content}</p>

      {/* Back Button */}
      <button
        onClick={() => router.push('/')}
        className="mt-6 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-900"
      >
        ← Back to Home
      </button>
    </article>
  );
}
