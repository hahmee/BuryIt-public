import { getClient } from '@/lib/urql/serverClient';
import { gql } from '@urql/core';
import Link from 'next/link';
import { Hash } from 'lucide-react';

// ISR: 5분마다 재생성
export const revalidate = 300;

const TRENDING_HASHTAGS_QUERY = gql`
  query TrendingHashtags($limit: Int) {
    trendingHashtags(limit: $limit) {
      tag
      count
    }
  }
`;

interface TrendingHashtag {
  tag: string;
  count: number;
}

export default async function TrendingSidebarDefault() {
  const client = getClient();

  const result = await client
    .query(TRENDING_HASHTAGS_QUERY, { limit: 10 })
    .toPromise();

  const hashtags: TrendingHashtag[] = (
    result.data?.trendingHashtags ?? []
  ).slice(0, 6);

  if (hashtags.length === 0) {
    return null;
  }

  return (
    <div>
      <div className='mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-400'>
        <Hash className='h-4 w-4' />
        Trending
      </div>
      <div className='space-y-1'>
        {hashtags.map((item) => (
          <Link
            key={item.tag}
            href={`/?tag=${item.tag}`}
            className='flex w-full items-center justify-between rounded-full px-3 py-2 text-left text-zinc-400 transition-colors hover:bg-zinc-800/50 hover:text-white'
          >
            <span className='text-sm'>#{item.tag}</span>
            <span className='text-xs text-zinc-600'>
              {item.count.toLocaleString()}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
