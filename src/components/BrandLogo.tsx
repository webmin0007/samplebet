import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';

export function BrandLogo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link href="/" aria-label="Lotus777 home" className={clsx('flex items-center shrink-0', className)}>
      <Image
        src="/assets/lotus777-logo.svg"
        width={compact ? 150 : 185}
        height={compact ? 38 : 51}
        priority
        alt="Lotus777"
        className={compact ? "h-[34px] sm:h-[38px] w-auto object-contain" : "h-auto w-full object-contain"}
      />
    </Link>
  );
}
