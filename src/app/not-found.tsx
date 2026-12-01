import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h2 className="text-3xl font-extrabold text-[#117A53]">404 - Page Not Found</h2>
      <p className="mt-2 text-sm text-gray-600">The page you are looking for does not exist or has been moved.</p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-[#117A53] px-6 py-2.5 text-xs font-bold text-white shadow transition hover:bg-[#0d6142]"
      >
        Back to Home
      </Link>
    </div>
  );
}
