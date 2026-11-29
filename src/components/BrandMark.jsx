export default function BrandMark({ className = 'brand-mark', style }) {
  return (
    <span className={className} style={style} aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <path d="M10 7v18M11 16l11-8M14 14l9 10" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="22.5" cy="8" r="2.2" fill="var(--brand-accent, #f05535)" />
      </svg>
    </span>
  );
}
