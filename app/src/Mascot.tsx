/** Static rubber-hose style mascot: an Italian flag with a smiley face, noodle limbs, white gloves. No animation. */
const INK = '#1a1a1a'

const glove = (cx: number, cy: number) => (
  <g stroke={INK} strokeWidth="3.5" fill="#fff" strokeLinejoin="round">
    <circle cx={cx} cy={cy} r="11" />
    <circle cx={cx - 8} cy={cy - 9} r="4.5" /><circle cx={cx} cy={cy - 12} r="4.5" /><circle cx={cx + 8} cy={cy - 9} r="4.5" />
    <circle cx={cx} cy={cy} r="9.5" stroke="none" />
  </g>
)
const eye = (cx: number) => (
  <g>
    <ellipse cx={cx} cy="68" rx="12" ry="15" fill="#fff" stroke={INK} strokeWidth="3.5" />
    <ellipse cx={cx + 2} cy="70" rx="6.5" ry="10" fill={INK} />
    <path d={`M${cx + 2} 70 L${cx + 9} 63 L${cx + 9} 70Z`} fill="#fff" />
  </g>
)

export function Mascot({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 200 240" role="img" aria-label="Smiling Italian flag mascot">
      <defs>
        <clipPath id="flag"><rect x="46" y="28" width="108" height="116" rx="12" /></clipPath>
      </defs>
      {/* legs */}
      <g fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round">
        <path d="M84 144 q-4 22 -14 36" /><path d="M116 144 q4 22 14 36" />
      </g>
      <g stroke={INK} strokeWidth="3.5">
        <ellipse cx="62" cy="188" rx="19" ry="9" fill="#f1e2b8" /><ellipse cx="138" cy="188" rx="19" ry="9" fill="#f1e2b8" />
      </g>
      {/* arms: one waving, one on hip */}
      <g fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round">
        <path d="M46 92 q-32 -4 -34 -34" /><path d="M154 100 q30 4 28 30" />
      </g>
      {glove(12, 48)}
      {glove(182, 138)}
      {/* body: the flag */}
      <g clipPath="url(#flag)">
        <rect x="46" y="28" width="36" height="116" fill="#009246" />
        <rect x="82" y="28" width="36" height="116" fill="#fff" />
        <rect x="118" y="28" width="36" height="116" fill="#ce2b37" />
      </g>
      <rect x="46" y="28" width="108" height="116" rx="12" fill="none" stroke={INK} strokeWidth="5" />
      {/* face */}
      {eye(86)}{eye(114)}
      <path d="M74 98 Q100 138 126 98 Q100 106 74 98Z" fill={INK} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M80 100 Q100 107 120 100 l-2 6 Q100 112 82 106z" fill="#fff" />
      <path d="M90 120 Q100 112 110 120 Q100 130 90 120z" fill="#e0505e" />
      <circle cx="66" cy="92" r="6" fill="#ff9aa2" opacity=".65" /><circle cx="134" cy="92" r="6" fill="#ff9aa2" opacity=".65" />
    </svg>
  )
}
