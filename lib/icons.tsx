/** Product pictograms + brand marks, ported from the original page SVGs. */

const PATHS: Record<string, string> = {
  shirt: "M22 6l-16 9 6 12 6-3v31h28V24l6 3 6-12-16-9c-1 5-5 8-10 8s-9-3-10-8z",
  pants: "M16 4h32l4 56H36L32 24l-4 36H12z",
  dress: "M24 4h6c0 3 4 3 4 0h6l-2 18 12 38H14l12-38z",
  hoodie: "M23 5c3-2 15-2 18 0l4 6 13 8-5 12-7-3v28H18V28l-7 3-5-12 13-8 4-6zm9 4c-4 0-7 3-7 6h14c0-3-3-6-7-6zm-8 29v10h16V38H24z",
  shorts: "M14 10h36l4 28H35l-3-11-3 11H10l4-28zm4 12v8h6v-8h-6zm22 0v8h6v-8h-6z",
};

export function ProductIcon({ icon }: { icon?: string }) {
  const d = PATHS[icon ?? ""] ?? PATHS.shirt;
  return (
    <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function PlainMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 330 200" fill="currentColor" aria-hidden="true">
      <path d="M40 0H242L75 165H330V200H0L170 35H40Z" />
      <path d="M262 0H330V35H228Z" />
      <path d="M163 83H330V117H163Z" />
    </svg>
  );
}

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" role="img" aria-label="Z-Expert monogram">
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#10245f" stroke="#f3bd55" strokeWidth="2" />
      <path d="M17 16h31L26 48h22v7H11l22-32H17z" fill="#f3bd55" />
      <path d="M48 16h7v7h-7zM38 31h17v7H38z" fill="#eef3fb" />
    </svg>
  );
}

export function BrandCopy() {
  return (
    <span className="brand-copy">
      <strong>Z-EXPERT</strong>
      <small>CLOTHING</small>
    </span>
  );
}

export function HeroLogo() {
  return (
    <svg className="hero-logo" viewBox="0 0 420 220" role="img" aria-label="Z-Expert Clothing logo">
      <defs>
        <linearGradient id="ze-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe09a" />
          <stop offset=".48" stopColor="#f3bd55" />
          <stop offset="1" stopColor="#c89131" />
        </linearGradient>
      </defs>
      <rect x="8" y="8" width="404" height="204" rx="32" fill="#0b1a4f" stroke="#f3bd55" strokeWidth="3" />
      <path d="M28 28h106l-83 120h83v38H13l84-120H28z" fill="url(#ze-gold)" transform="translate(8 4) scale(.92)" />
      <text x="230" y="82" fill="#ffffff" fontFamily="Georgia,serif" fontSize="54" fontWeight="700" letterSpacing="8">Z-EXPERT</text>
      <path d="M232 102h143" stroke="#f3bd55" strokeWidth="4" />
      <text x="232" y="136" fill="#dce5ff" fontFamily="Montserrat,Arial,sans-serif" fontSize="17" fontWeight="700" letterSpacing="9">CLOTHING</text>
      <text x="232" y="174" fill="#f3bd55" fontFamily="Georgia,serif" fontSize="20" fontStyle="italic">Much better, forever.</text>
    </svg>
  );
}
