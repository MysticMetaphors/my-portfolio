export function Arrow({ className = "size-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" aria-hidden>
      <path d="M2 10h15M11 4l6 6-6 6" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
