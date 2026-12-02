'use client';

import { Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ExchangeLobby } from '@/components/ExchangeLobby';
import { sportSlugs } from '@/data/sports';
import { normalizeSportSlug } from '@/data/reddy66';

function SportRouteContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const rawSlug = typeof params?.sport === 'string' ? params.sport : '';
  const league = searchParams?.get('league') || '';
  const norm = normalizeSportSlug(rawSlug);

  if (!sportSlugs.includes(rawSlug.toLowerCase()) && !sportSlugs.includes(norm)) {
    return (
      <div className="flex flex-col items-center justify-center bg-white p-8 py-24">
        <h1 className="text-3xl font-black text-[#0f2462]">404</h1>
        <p className="mt-2 text-sm text-[#343a40]">Sport not found</p>
        <Link
          href="/"
          className="mt-4 bg-[#1a3da6] px-4 py-2 text-xs font-bold uppercase text-white"
        >
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <ExchangeLobby
      key={`${norm}-${league}`}
      defaultTab={norm}
      initialLeague={league}
      standaloneSportPage
    />
  );
}

export default function ExchangeSportPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-[#343a40]">Loading...</div>}>
      <SportRouteContent />
    </Suspense>
  );
}
