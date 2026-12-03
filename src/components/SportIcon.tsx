import Image from 'next/image';
import clsx from 'clsx';

export function SportIcon({
  sport,
  className = 'h-4 w-4',
  light = false,
}: {
  sport: string;
  className?: string;
  light?: boolean;
}) {
  const key = (sport || '').toLowerCase();

  if (key === 'football' || key === 'soccer') {
    return (
      <Image
        src="/assets/extractpics-files/football-icon-DKauPYdm-extractpics.svg"
        alt="Football"
        width={16}
        height={16}
        className={clsx(className, 'shrink-0 object-contain', light && 'invert brightness-200')}
      />
    );
  }

  if (key === 'baseball') {
    return (
      <Image
        src="/assets/extractpics-files/Baseball-DcaTf_fG-extractpics.svg"
        alt="Baseball"
        width={16}
        height={16}
        className={clsx(className, 'shrink-0 object-contain', light && 'invert brightness-200')}
      />
    );
  }

  if (key === 'table-tennis') {
    return (
      <Image
        src="/assets/extractpics-files/ic_table_tennis-XLlHSOek-extractpics.svg"
        alt="Table Tennis"
        width={16}
        height={16}
        className={clsx(className, 'shrink-0 object-contain', light && 'invert brightness-200')}
      />
    );
  }

  if (key === 'rugby') {
    return (
      <Image
        src="/assets/extractpics-files/ic_rugby-DX0ZAe9W-extractpics.png"
        alt="Rugby"
        width={16}
        height={16}
        className={clsx(className, 'shrink-0 object-contain', light && 'brightness-200')}
      />
    );
  }

  if (key === 'inplay') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill="currentColor">
        <circle cx="12" cy="12" r="10" fill={light ? '#ffffff' : '#167122'} />
        <polygon points="10,8 17,12 10,16" fill={light ? '#0f2462' : '#ffffff'} />
      </svg>
    );
  }

  if (key === 'cricket') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill="none">
        <circle cx="12" cy="12" r="9.5" fill={light ? '#ffffff' : '#DC2626'} />
        <path
          d="M5 7c4 4 10 10 14 10"
          stroke={light ? '#0f2462' : '#ffffff'}
          strokeWidth="1.8"
          strokeDasharray="2 1.5"
        />
      </svg>
    );
  }

  if (key === 'tennis') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill="none">
        <circle cx="12" cy="12" r="9.5" fill={light ? '#ffffff' : '#84CC16'} />
        <path d="M5 7.5C8 9 9.5 12 9.5 16.5" stroke={light ? '#0f2462' : '#ffffff'} strokeWidth="1.6" />
        <path d="M19 16.5C16 15 14.5 12 14.5 7.5" stroke={light ? '#0f2462' : '#ffffff'} strokeWidth="1.6" />
      </svg>
    );
  }

  if (key === 'horse' || key === 'horse-racing' || key === 'horserace') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill={light ? '#ffffff' : '#92400E'}>
        <path d="M20 7c-.5-1.5-2-2-3-2l-2-2c-.5-.5-1.5-.5-2 0l-1.5 2c-.5.5-1 1-1.5 1.5L8 7c-1.5 0-2.5 1-2.5 2.5 0 .5.2 1 .5 1.5L4 13c-.5.5-.5 1.5 0 2l1.5 1.5L7 16l3 4c.5.5 1.5.5 2 0l1-1 3.5 1c.5 0 1-.2 1.5-.5L20 17v-4c0-.5-.2-1-.5-1.5L20 9V7z" />
      </svg>
    );
  }

  if (key === 'greyhound' || key === 'greyhound-racing') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill={light ? '#ffffff' : '#0284C7'}>
        <path d="M3 14c2-1 4-1.5 6-1 1.5.4 3 1.2 4.5 1.2s3-.8 4.5-2.2l2-2c.5-.5 1.2-.8 2-.8h1v2c-.5.2-1 .5-1.5.9l-2 2c-1.5 1.5-3.2 2.5-5.2 2.5-2 0-3.8-.8-5.3-1.6L5 16l-2 1v-3z" />
        <circle cx="20.5" cy="8.5" r="1.5" />
      </svg>
    );
  }

  if (key === 'basketball') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill="none">
        <circle cx="12" cy="12" r="9" fill={light ? '#ffffff' : '#EA580C'} />
        <line x1="3" y1="12" x2="21" y2="12" stroke={light ? '#0f2462' : '#1F2937'} strokeWidth="1.3" />
        <line x1="12" y1="3" x2="12" y2="21" stroke={light ? '#0f2462' : '#1F2937'} strokeWidth="1.3" />
      </svg>
    );
  }

  if (key === 'binary') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill="none">
        <rect x="4" y="11" width="3.5" height="9" rx="1" fill={light ? '#ffffff' : '#06B6D4'} />
        <rect x="10.25" y="6" width="3.5" height="14" rx="1" fill={light ? '#ffffff' : '#1a3da6'} />
        <rect x="16.5" y="3" width="3.5" height="17" rx="1" fill={light ? '#ffffff' : '#0f2462'} />
      </svg>
    );
  }

  if (key === 'politics') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill={light ? '#ffffff' : '#D97706'}>
        <path d="M12 2L3 7v2h18V7L12 2zm-7 8h2v8H5v-8zm5 0h2v8h-2v-8zm5 0h2v8h-2v-8zm5 0h2v8h-2v-8zM2 20v2h20v-2H2z" />
      </svg>
    );
  }

  if (key === 'cockfight' || key === 'cock-fight') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill={light ? '#ffffff' : '#DC2626'}>
        <path d="M16 4c-1.5 0-2.5 1-3 2l-2-1c-.5 1.2-.2 2.5.5 3.3L9 11c-2.5.5-4 2.5-4 5h4l2 4h2l-.5-4H16c2 0 3.5-1.5 3.5-3.5 0-1.5-.8-2.8-2-3.5.5-.8 1-1.8.5-3-.3-1.2-1-2-2-2z" />
      </svg>
    );
  }

  if (key === 'fantasy' || key === 'fantasy11') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill={light ? '#fab418' : '#7C3AED'}>
        <path d="M12 2l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.2l-5.9 3.2 1.2-6.7L2.4 9l6.7-.9L12 2z" />
      </svg>
    );
  }

  if (key === 'ice-hockey') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill="none">
        <path d="M4 18l8-11 4 11" stroke={light ? '#ffffff' : '#0EA5E9'} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="14" y="16" width="6" height="3" rx="1.5" fill={light ? '#fab418' : '#0f2462'} />
      </svg>
    );
  }

  if (key === 'mma') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill={light ? '#ffffff' : '#B91C1C'}>
        <path d="M7 8a5 5 0 0110 0v5a4 4 0 01-4 4h-2a4 4 0 01-4-4V8zm2 10h6v3H9v-3z" />
      </svg>
    );
  }

  if (key === 'darts') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill="none">
        <circle cx="12" cy="12" r="9" stroke={light ? '#ffffff' : '#EF4444'} strokeWidth="2" />
        <circle cx="12" cy="12" r="5" stroke={light ? '#fab418' : '#16A34A'} strokeWidth="2" />
        <circle cx="12" cy="12" r="2" fill={light ? '#ffffff' : '#EF4444'} />
      </svg>
    );
  }

  if (key === 'futsal' || key === 'kabaddi' || key === 'volleyball') {
    return (
      <svg viewBox="0 0 24 24" className={clsx(className, 'shrink-0')} fill="none">
        <circle cx="12" cy="12" r="9" fill={light ? '#ffffff' : '#0f2462'} />
        <path d="M6 9c3.5 1 8.5 1 12 0M6 15c3.5-1 8.5-1 12 0M12 3v18" stroke={light ? '#0f2462' : '#fab418'} strokeWidth="1.6" />
      </svg>
    );
  }

  return (
    <Image
      src="/assets/extractpics-files/ball-icon-black-D0x1QcFu-extractpics.svg"
      alt={sport}
      width={16}
      height={16}
      className={clsx(className, 'shrink-0 object-contain', light && 'invert brightness-200')}
    />
  );
}
