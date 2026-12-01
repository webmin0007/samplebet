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
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h2 className="text-2xl font-bold text-red-600">Something went wrong!</h2>
      <p className="mt-2 text-sm text-gray-600">An unexpected error has occurred.</p>
      <button
        onClick={() => reset()}
        className="mt-4 rounded-full bg-[#117A53] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#0d6142]"
      >
        Try again
      </button>
    </div>
  );
}
