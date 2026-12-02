'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-4 text-center">
      <h2 className="text-2xl font-bold text-[#dc2626]">Something went wrong!</h2>
      <p className="mt-2 text-sm text-[#343a40]">An unexpected error has occurred.</p>
      <button
        onClick={() => reset()}
        className="mt-4 bg-[#1a3da6] px-5 py-2 text-xs font-bold uppercase text-white transition hover:bg-[#0f2462]"
      >
        Try again
      </button>
    </div>
  );
}
