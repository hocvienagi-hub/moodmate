import { useId } from 'react';

/** MoodMate app mark: a caring speech bubble with a heart and a little star. */
export function BrandMark({ className = 'w-9 h-9' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const bg = `mm-bg-${uid}`;
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5E3FE8" />
          <stop offset="0.55" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill={`url(#${bg})`} />
      <path
        d="M256 118c-86 0-150 56-150 128 0 40 20 75 52 98l-12 52c-2 9 8 16 16 11l58-34c12 2 24 3 36 3 86 0 150-56 150-130S342 118 256 118z"
        fill="#fff"
      />
      <path
        d="M256 312c-6 0-11-2-15-6l-44-42c-20-19-20-49 0-66 18-16 44-13 59 5 15-18 41-21 59-5 20 17 20 47 0 66l-44 42c-4 4-9 6-15 6z"
        fill={`url(#${bg})`}
      />
      <path d="M396 74c4 27 18 41 45 45-27 4-41 18-45 45-4-27-18-41-45-45 27-4 41-18 45-45z" fill="#FDE68A" />
    </svg>
  );
}
