import type { CSSProperties, ReactNode } from 'react';

export type IconName =
  | 'image'
  | 'jpg'
  | 'merge'
  | 'split'
  | 'extract'
  | 'remove'
  | 'rotate'
  | 'number'
  | 'watermark'
  | 'pdf-images'
  | 'arrow'
  | 'check'
  | 'upload'
  | 'lock'
  | 'chevron';

const paths: Record<IconName, ReactNode> = {
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="8.5" cy="9.5" r="1.6" />
      <path d="m4 17 4.6-4.4a2 2 0 0 1 2.7 0L20 20" />
    </>
  ),
  jpg: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M7 15v-6h2.2a2 2 0 0 1 0 4H7" />
      <path d="M14.5 15h2.2v-3h-2.2z" />
    </>
  ),
  merge: (
    <>
      <path d="M7 3v5a4 4 0 0 0 4 4h6" />
      <path d="M7 21v-5a4 4 0 0 1 4-4" />
      <path d="m14 9 3 3-3 3" />
      <rect x="3" y="3" width="4" height="4" rx="1" />
      <rect x="3" y="17" width="4" height="4" rx="1" />
    </>
  ),
  split: (
    <>
      <path d="M6 3v4a4 4 0 0 0 4 4h8" />
      <path d="M6 21v-4a4 4 0 0 1 4-4" />
      <path d="m15 8 3 3-3 3" />
      <rect x="3" y="16" width="4" height="4" rx="1" />
    </>
  ),
  extract: (
    <>
      <path d="M4 4h11l5 5v11H4z" />
      <path d="M14 4v6h6" />
      <path d="M9 14h6M12 11v6" />
    </>
  ),
  remove: (
    <>
      <path d="M4 4h11l5 5v11H4z" />
      <path d="M14 4v6h6" />
      <path d="M9 14h6" />
    </>
  ),
  rotate: (
    <>
      <path d="M20 11a8 8 0 1 0-2.5 6.3" />
      <path d="M20 4v7h-7" />
    </>
  ),
  number: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2.5" />
      <path d="M9 8h4v8M9 16h5" />
    </>
  ),
  watermark: (
    <>
      <path d="M4 17 20 5" />
      <path d="M4 11h6M4 15h4M14 19h6M17 15h3" />
    </>
  ),
  'pdf-images': (
    <>
      <path d="M4 4h11l5 5v11H4z" />
      <path d="M14 4v6h6" />
      <rect x="8" y="13" width="4" height="4" rx="1" />
      <circle cx="15.5" cy="15" r="1.2" />
    </>
  ),
  arrow: (
    <>
      <path d="M5 12h13" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  check: <path d="m5 13 4 4L19 7" />,
  upload: (
    <>
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M4 16v2.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V16" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
};

export default function Icon({
  name,
  size = 20,
  strokeWidth = 1.6,
  className,
  style,
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      className={className}
      style={style}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
