'use client';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useInView } from 'react-intersection-observer';
import { useEffect } from 'react';
import { api } from '@/lib/axios';
import { SubmissionCard } from '@/components/SubmissionCard';

export default function HomeFeedPage() {
  const { data, fetchNextPage, hasNextPage, isLoading } = useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: async ({ pageParam = 1 }) => {
      const { data } = await api.get('/submissions/feed', { params: { page: pageParam, limit: 10 } });
      return data.data ?? data;
    },
    initialPageParam: 1,
    getNextPageParam: (last: any, pages) => (last?.length ? pages.length + 1 : undefined),
  });
  const { ref, inView } = useInView();
  useEffect(() => { if (inView && hasNextPage) fetchNextPage(); }, [inView]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 space-y-6">
      {isLoading && <p>Loading feed…</p>}
      {data?.pages?.flat().map((s: any) => <SubmissionCard key={s.id} submission={s} />)}
      <div ref={ref} className="h-10" />
    </div>
  );
}
