import Link from "next/link";

export function GMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Galib Studio logo">
      <defs>
        <linearGradient id="g-grad" x1="0" y1="0" x2="48" y2="48">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#70D8F5" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill="#101626" stroke="#A78BFA" strokeOpacity="0.35" />
      <path
        d="M33 15.5A11 11 0 1 0 35.5 27H26v-4.5h9.5A6.8 6.8 0 1 1 29 17.6"
        fill="none" stroke="url(#g-grad)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"
      />
      <circle cx="34.5" cy="14.5" r="2.4" fill="#70D8F5" />
      <circle cx="39" cy="20" r="1.6" fill="#A78BFA" />
      <circle cx="30" cy="11" r="1.4" fill="#F7F8FF" />
    </svg>
  );
}

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="Galib Studio — home">
      <GMark />
      <span className="leading-none">
        <span className="block font-display text-lg font-bold tracking-wide text-paper">GALIB <span className="text-violet2">STUDIO</span></span>
        <span className="block text-[11px] uppercase tracking-[0.22em] text-muted2">Drone Show Generator</span>
      </span>
    </Link>
  );
}
