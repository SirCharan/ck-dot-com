export function Mark({ className = "sg-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18.36 6.64A9 9 0 1 0 21 12" />
      <line x1="12" y1="12" x2="20" y2="4" />
    </svg>
  );
}
