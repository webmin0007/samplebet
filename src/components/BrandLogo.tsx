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
      aria-label="Rudra777 home"
      className={clsx('flex items-center shrink-0', className)}
    >
      <svg
        viewBox="0 0 490 108"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Rudra777"
        className={
          compact
            ? 'h-[38px] w-[110px] min-[921px]:h-[46px] min-[921px]:w-[130px] object-contain'
            : 'h-auto w-full object-contain'
        }
      >
        <defs>
          <linearGradient id="r777-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE840" />
            <stop offset="45%" stopColor="#FFB200" />
            <stop offset="100%" stopColor="#FF7800" />
          </linearGradient>
        </defs>

        {/* 3D extrusion — darkest layer furthest back */}
        <text
          x="17" y="90"
          fontFamily="'Arial Rounded MT Bold','Helvetica Rounded','Arial Black',sans-serif"
          fontSize="86" fontWeight="900"
          fill="#7A1E00"
        >Rudra777</text>

        {/* Mid extrusion layer */}
        <text
          x="13" y="87"
          fontFamily="'Arial Rounded MT Bold','Helvetica Rounded','Arial Black',sans-serif"
          fontSize="86" fontWeight="900"
          fill="#C43800"
        >Rudra777</text>

        {/* White halo for the bubbly rounded edge */}
        <text
          x="6" y="82"
          fontFamily="'Arial Rounded MT Bold','Helvetica Rounded','Arial Black',sans-serif"
          fontSize="86" fontWeight="900"
          fill="white"
          stroke="white"
          strokeWidth="6"
          strokeLinejoin="round"
          strokeLinecap="round"
        >Rudra777</text>

        {/* Main gradient text on top */}
        <text
          x="6" y="82"
          fontFamily="'Arial Rounded MT Bold','Helvetica Rounded','Arial Black',sans-serif"
          fontSize="86" fontWeight="900"
          fill="url(#r777-fill)"
        >Rudra777</text>
      </svg>
    </Link>
  );
}
