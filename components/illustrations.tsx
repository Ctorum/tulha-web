// Enamelware illustrations for empty states. Colors come from CSS tokens.

const ink = "var(--ill-ink)";
const enamel = "var(--ill-enamel)";
const paper = "var(--ill-paper)";
const mustard = "var(--ill-mustard)";

function Speckles({ dots }: { dots: [number, number][] }) {
  return (
    <g fill={paper} opacity="0.85">
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.6 : 1} />
      ))}
    </g>
  );
}

/** A glass jar with a blank label: empty pantry. */
export function JarArt() {
  return (
    <svg viewBox="0 0 160 140" width="160" height="140" aria-hidden="true">
      <ellipse cx="80" cy="128" rx="46" ry="5" fill="var(--ill-shadow)" />
      <rect x="50" y="22" width="60" height="16" rx="5" fill={enamel} stroke={ink} strokeWidth="2.5" />
      <Speckles dots={[[58, 28], [72, 32], [88, 27], [101, 31]]} />
      <path
        d="M54 38h52c4 0 8 6 8 12v62c0 7-5 12-12 12H58c-7 0-12-5-12-12V50c0-6 4-12 8-12Z"
        fill="var(--ill-glass)"
        stroke={ink}
        strokeWidth="2.5"
      />
      <path d="M58 52c-2 14-2 40 0 56" stroke={paper} strokeWidth="4" strokeLinecap="round" opacity="0.9" />
      <rect x="60" y="70" width="40" height="26" rx="3" fill={paper} stroke={ink} strokeWidth="2" transform="rotate(-3 80 83)" />
      <path d="M67 80h20M67 87h12" stroke={ink} strokeWidth="2" strokeLinecap="round" strokeDasharray="1 5" transform="rotate(-3 80 83)" />
    </svg>
  );
}

/** An enamel pot with lid, steam curling: nothing expiring. */
export function PotArt() {
  return (
    <svg viewBox="0 0 160 140" width="160" height="140" aria-hidden="true">
      <ellipse cx="80" cy="128" rx="50" ry="5" fill="var(--ill-shadow)" />
      <path d="M68 20c-4 5 4 8 0 14M82 14c-4 6 4 10 0 18M96 20c-4 5 4 8 0 14" stroke={ink} strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.5" />
      <path d="M40 54h80c0-8-18-14-40-14S40 46 40 54Z" fill={enamel} stroke={ink} strokeWidth="2.5" />
      <rect x="73" y="34" width="14" height="7" rx="3.5" fill={ink} />
      <path d="M44 58h72l-4 54c-1 7-6 12-13 12H61c-7 0-12-5-13-12l-4-54Z" fill={enamel} stroke={ink} strokeWidth="2.5" />
      <path d="M40 56h80" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <path d="M44 70h-10c-4 0-4 8 0 8h11M116 70h10c4 0 4 8 0 8h-11" stroke={ink} strokeWidth="2.5" fill="none" />
      <Speckles dots={[[56, 76], [70, 92], [92, 80], [104, 100], [64, 108], [86, 112], [99, 68], [60, 46], [96, 47]]} />
      <circle cx="80" cy="95" r="10" fill={mustard} stroke={ink} strokeWidth="2" />
      <path d="m75.5 95 3 3 6-6" stroke={ink} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A woven market basket: nothing missing. */
export function BasketArt() {
  return (
    <svg viewBox="0 0 160 140" width="160" height="140" aria-hidden="true">
      <ellipse cx="80" cy="128" rx="52" ry="5" fill="var(--ill-shadow)" />
      <path d="M48 58c0-26 64-26 64 0" stroke={ink} strokeWidth="3" fill="none" />
      <path d="M58 54c6-12 34-14 44 0" stroke={mustard} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M32 60h96l-10 54c-1 6-6 10-12 10H54c-6 0-11-4-12-10L32 60Z" fill={mustard} stroke={ink} strokeWidth="2.5" />
      <path d="M38 76h84M41 92h78M44 108h72" stroke={ink} strokeWidth="2" opacity="0.55" />
      <path d="M58 60l4 64M80 60v64M102 60l-4 64" stroke={ink} strokeWidth="2" opacity="0.35" />
      <rect x="28" y="54" width="104" height="10" rx="5" fill={enamel} stroke={ink} strokeWidth="2.5" />
      <Speckles dots={[[40, 58], [62, 60], [90, 57], [118, 60]]} />
    </svg>
  );
}

/* ───────── Section thumbnails (40×40, one per market section) ───────── */

const red = "var(--ill-red)";
const leaf = "var(--ill-leaf)";
const bread = "var(--ill-bread)";
const glass = "var(--ill-glass)";
const line = { stroke: ink, strokeWidth: 1.75, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const SECTION_ART: Record<string, React.ReactNode> = {
  Hortifrúti: (
    <>
      <path d="M20 14c-4-3-11-2-11 7 0 7 5 12 8 12 1.5 0 2-.8 3-.8s1.5.8 3 .8c3 0 8-5 8-12 0-9-7-10-11-7Z" fill={red} {...line} />
      <path d="M20 14c0-3 1-5 2.5-6.5" fill="none" {...line} />
      <path d="M22 11c2-4 6-4.5 8-3.5-1 3-5 4.5-8 3.5Z" fill={leaf} {...line} />
      <path d="M13.5 19c-.5 2-.3 4 .5 6" fill="none" stroke={paper} strokeWidth="2" strokeLinecap="round" opacity="0.8" />
    </>
  ),
  Padaria: (
    <>
      <path d="M7 23c0-6.5 5.5-11 13-11s13 4.5 13 11v7c0 1.5-1 2.5-2.5 2.5h-21C8 32.5 7 31.5 7 30Z" fill={bread} {...line} />
      <path d="M14 17.5l2.5 4M19.5 16.5l2.5 4M25 17.5l2.5 4" fill="none" {...line} />
    </>
  ),
  Laticínios: (
    <>
      <path d="M12 17h16v16.5H12Z" fill={paper} {...line} />
      <path d="M12 17l3-6.5h10l3 6.5Z" fill={enamel} {...line} />
      <path d="M17.5 6h5v4.5h-5Z" fill={mustard} {...line} />
      <path d="M12 22.5h16v6H12Z" fill={enamel} {...line} />
      <Speckles dots={[[15, 25], [21, 24], [25, 26.5]]} />
    </>
  ),
  "Carnes e ovos": (
    <>
      <path d="M15.5 13c-4 0-7 6.5-7 11.5 0 4 3 7 7 7s7-3 7-7C22.5 19.5 19.5 13 15.5 13Z" fill={paper} {...line} />
      <path d="M25 10.5c-4 0-7 6.5-7 11.5 0 4 3 7 7 7s7-3 7-7c0-5-3-11.5-7-11.5Z" fill={paper} {...line} />
      <path d="M22.5 15c-1 1.5-1.5 3-1.5 4.5" fill="none" stroke={mustard} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  Mercearia: (
    <>
      <path d="M12.5 7.5h15v5h-15Z" fill={enamel} {...line} />
      <path d="M13.5 12.5h13c1.5 0 3 2 3 4v14c0 1.5-1 2.5-2.5 2.5H13c-1.5 0-2.5-1-2.5-2.5v-14c0-2 1.5-4 3-4Z" fill={glass} {...line} />
      <path d="M13.5 19.5h13v7h-13Z" fill={mustard} {...line} />
      <Speckles dots={[[15, 10], [20, 9.5], [25, 10.5]]} />
    </>
  ),
  Bebidas: (
    <>
      <path d="M17 5.5h6v6l3 5v15.5c0 1-1 2-2 2h-8c-1 0-2-1-2-2V16.5l3-5Z" fill={glass} {...line} />
      <path d="M17 5.5h6v3h-6Z" fill={enamel} {...line} />
      <path d="M14 20.5h12v7H14Z" fill={red} {...line} />
    </>
  ),
  Congelados: (
    <>
      <rect x="7.5" y="7.5" width="25" height="25" rx="6" fill={glass} {...line} />
      <path d="M20 12v16M13 16l14 8M13 24l14-8" fill="none" stroke={enamel} strokeWidth="2" strokeLinecap="round" />
      <path d="M17.5 12.5 20 15l2.5-2.5M17.5 27.5 20 25l2.5 2.5" fill="none" stroke={enamel} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  Limpeza: (
    <>
      <path d="M14 17.5h12l1 14.5c0 1.5-1 2.5-2.5 2.5h-9C14 34.5 13 33.5 13 32Z" fill={enamel} {...line} />
      <path d="M16.5 11h7.5v6.5h-7.5Z" fill={paper} {...line} />
      <path d="M24 11h5.5v3.5H24M16.5 13.5 13 18" fill="none" {...line} />
      <path d="M31.5 10.5h.01M32.5 14h.01M31 7.5h.01" stroke={ink} strokeWidth="2.25" strokeLinecap="round" />
      <Speckles dots={[[17, 24], [22, 28], [19, 31], [24, 22]]} />
    </>
  ),
  Higiene: (
    <>
      <rect x="7.5" y="19" width="25" height="13" rx="5.5" fill={paper} {...line} />
      <path d="M12 23.5h9" fill="none" stroke={enamel} strokeWidth="2" strokeLinecap="round" />
      <circle cx="15" cy="13" r="4" fill={glass} {...line} />
      <circle cx="23.5" cy="10" r="2.5" fill={glass} {...line} />
      <circle cx="27" cy="15.5" r="1.75" fill={glass} {...line} />
    </>
  ),
};

/** Small enamel-style drawing for a market section, used as a row thumbnail. */
export function SectionArt({ section, size = 32 }: { section: string; size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      {SECTION_ART[section] ?? SECTION_ART.Mercearia}
    </svg>
  );
}
