import { cn } from "@/lib/utils";

/**
 * Pesto & Pine mark: pine tile, yellow roofline, cream arched doorway and a
 * hanging lamp. Keep in sync with public/favicon.svg.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Pesto and Pine logo">
      <rect width="64" height="64" rx="16" fill="#173F2E" />
      <path
        d="M10 29 32 11l22 18"
        fill="none"
        stroke="#F2C94C"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 54V38a12 12 0 0 1 24 0v16"
        fill="none"
        stroke="#F6F1E2"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path d="M32 27v5" stroke="#F6F1E2" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="38" r="5.5" fill="#F2C94C" />
    </svg>
  );
}

/** Pine badge used as a stamp or sticker accent in page content. */
export function PineBadge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#F2C94C" />
      <path d="M32 12 43 27h-7l9 13H19l9-13h-7Z" fill="#173F2E" />
      <path d="M32 40v9" stroke="#173F2E" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/** Small two-leaf basil sprig, decorative motif for page content only. */
export function BasilSprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <path
        d="M24 42c0-10 0-18 0-26"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M24 26C16 26 10 20 9 11c9 0 15 6 15 15Z" fill="currentColor" opacity="0.85" />
      <path d="M24 20c8 0 14-6 15-15-9 0-15 6-15 15Z" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="size-9 shrink-0" />
      <span className="display text-2xl whitespace-nowrap">Pesto &amp; Pine</span>
    </span>
  );
}

// Shape rule for the whole site: buttons are pills, photos and panels use
// rounded-2xl, fields use rounded-xl.
export const button =
  "group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold whitespace-nowrap transition-[transform,background-color,color,border-color] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";
export const buttonAccent = `${button} bg-accent text-accent-foreground hover:bg-accent/85`;
export const buttonDark = `${button} bg-primary text-primary-foreground hover:bg-primary/90`;
export const buttonOutline = `${button} border border-foreground/25 hover:border-foreground hover:bg-foreground hover:text-background`;

export const fieldClass =
  "mt-2 w-full rounded-xl border border-foreground/25 bg-background px-4 py-3.5 text-base font-normal text-foreground outline-hidden transition-[border-color,box-shadow] duration-150 focus:border-foreground focus:ring-3 focus:ring-foreground/20";
