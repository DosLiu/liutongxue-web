export function BrandBotIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 7h.01M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" />
      <path d="m20 7 2 .5-2 .5M10 18v3M14 17.75V21" />
    </svg>
  );
}

export function LeadBotIcon({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21 6.5c-.8.4-1.6.6-2.5.7.9-.5 1.6-1.4 1.9-2.4-.8.5-1.8.9-2.8 1.1a4.3 4.3 0 0 0-7.4 3.9A12.2 12.2 0 0 1 3.3 5.3a4.3 4.3 0 0 0 1.3 5.8c-.7 0-1.4-.2-2-.5v.1a4.3 4.3 0 0 0 3.5 4.2c-.6.2-1.3.2-1.9.1a4.3 4.3 0 0 0 4 3A8.7 8.7 0 0 1 2 19.8a12.3 12.3 0 0 0 6.6 1.9c8 0 12.3-6.6 12.3-12.3v-.6c.8-.6 1.5-1.4 2.1-2.3Z" />
    </svg>
  );
}

export function WriterBotIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.6 6.4L21 9.3l-4.8 4.4 1.4 6.5L12 16.9 6.4 20.2l1.4-6.5L3 9.3l6.4-.9L12 2z" />
    </svg>
  );
}

export function EditorBotIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="3" />
      <path d="M7 4v16M17 4v16M2 9h5M2 15h5M17 9h5M17 15h5" />
    </svg>
  );
}

export function GroupBotIcon({ size = 19 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="10" r="5" fill="#2563eb" opacity="0.92" />
      <circle cx="15.5" cy="14" r="4.5" fill="#10b981" opacity="0.92" />
      <circle cx="16" cy="7.5" r="3" fill="#f59e0b" opacity="0.94" />
    </svg>
  );
}
