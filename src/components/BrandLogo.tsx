import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';

export function BrandLogo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Reddy66 home"
      className={clsx('flex items-center shrink-0', className)}
    >
      <Image
        src="/assets/extractpics-files/title-extractpics.png"
        width={compact ? 130 : 185}
        height={compact ? 46 : 64}
        priority
        alt="Reddy66"
        className={
          compact
            ? 'h-[38px] w-[110px] min-[921px]:h-[46px] min-[921px]:w-[130px] object-contain'
            : 'h-auto w-full object-contain'
        }
      />
    </Link>
  );
}
