'use client';

import { useEffect, useState, type ReactNode } from 'react';

interface SkeletonGateProps {
  children: ReactNode;
  fallback: ReactNode;
}

export function SkeletonGate({ children, fallback }: SkeletonGateProps) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 600);
    return () => clearTimeout(timer);
  }, []);

  if (!loaded) return <>{fallback}</>;
  return <>{children}</>;
}

export function SkeletonBox({ className = '' }: { className?: string }) {
  return <div className={`skeleton rounded-lg ${className}`} />;
}

export function SkeletonMatchRow() {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-center gap-4">
        <div className="flex-1 space-y-2">
          <SkeletonBox className="h-3 w-24" />
          <SkeletonBox className="h-5 w-48" />
        </div>
        <div className="flex gap-1">
          <SkeletonBox className="h-12 w-14" />
          <SkeletonBox className="h-12 w-14" />
          <SkeletonBox className="h-12 w-14" />
          <SkeletonBox className="h-12 w-14" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-lg border border-border bg-surface p-4 space-y-3">
      <SkeletonBox className="h-4 w-32" />
      <SkeletonBox className="h-6 w-full" />
      <SkeletonBox className="h-4 w-24" />
    </div>
  );
}

