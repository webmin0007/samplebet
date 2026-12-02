import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-4 text-center">
      <h2 className="text-3xl font-extrabold text-[#0f2462]">404 - Page Not Found</h2>
      <p className="mt-2 text-sm text-[#343a40]">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-6 bg-[#1a3da6] px-6 py-2.5 text-xs font-bold uppercase text-white shadow transition hover:bg-[#0f2462]"
      >
        Back to Home
      </Link>
    </div>
  );
}
