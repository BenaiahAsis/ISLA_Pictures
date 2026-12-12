/** Inline SVG icons copied from the prototype. */

export function Arrow({ className = "arrow" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 18 10" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M0 5h17M13 1l4 4-4 4" />
    </svg>
  );
}

export function ArrowBack() {
  return (
    <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M18 5H1M5 1L1 5l4 4" />
    </svg>
  );
}

export function ChevronLeft() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M17 6H1M6 1L1 6l5 5" />
    </svg>
  );
}

export function ChevronRight() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M1 6h16M12 1l5 5-5 5" />
    </svg>
  );
}

export function MessengerIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.4 2 2 6.1 2 11.4c0 2.9 1.4 5.5 3.6 7.2V22l3.3-1.8c1 .3 2 .4 3.1.4 5.6 0 10-4.1 10-9.4S17.6 2 12 2zm1 12.6l-2.6-2.7-5 2.7 5.5-5.8 2.6 2.7 5-2.7-5.5 5.8z" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M1 8l7 7L21 1" />
    </svg>
  );
}
