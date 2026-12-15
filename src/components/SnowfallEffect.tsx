import "./SnowfallEffect.css";

// Muted, slightly desaturated festive bulb colors (warm gold, cranberry,
// pine, ice blue) — saturated primary colors look cheap against this site's
// cream/ink palette.
const BULB_COLORS = [
  "oklch(0.82 0.14 85)", // gold
  "oklch(0.58 0.2 22)", // cranberry
  "oklch(0.7 0.13 155)", // pine/mint
  "oklch(0.8 0.08 235)", // ice blue
];
const TILE_COUNT = 28; // 28 × 96px covers screens up to ~2700px wide

/**
 * Purely decorative Christmas overlay:
 *  - a string of twinkling lights draped along the top edge of the viewport
 *  - a gentle frosted glow along the bottom edge
 * Never intercepts clicks (pointer-events: none throughout). The twinkle is
 * disabled under prefers-reduced-motion; the static garland and frost stay. Only rendered while the Christmas theme is active (see
 * useActiveTheme() in lib/site-theme.ts) and lazy-loaded from there so no one
 * outside that theme pays for it.
 */
export function SnowfallEffect() {
  return (
    <>
      <div className="dc-xmas-lights" aria-hidden="true">
        {Array.from({ length: TILE_COUNT }, (_, i) => (
          <svg key={i} className="dc-xmas-lights__tile" viewBox="0 0 96 30" width="96" height="30">
            <path className="dc-xmas-lights__wire" d="M0 2 Q 48 16 96 2" fill="none" />
            {[0.28, 0.72].map((t, j) => {
              // Point on the quadratic curve at parameter t, so each bulb
              // hangs exactly on the wire.
              const x = 96 * t;
              const y = (1 - t) * (1 - t) * 2 + 2 * (1 - t) * t * 16 + t * t * 2;
              const color = BULB_COLORS[(i * 2 + j) % BULB_COLORS.length];
              return (
                <g key={j} className="dc-xmas-lights__bulb" style={{ animationDelay: `${((i * 2 + j) % 7) * -0.45}s` }}>
                  <rect x={x - 1.6} y={y} width="3.2" height="3" rx="0.8" className="dc-xmas-lights__cap" />
                  <ellipse cx={x} cy={y + 7} rx="3.4" ry="4.6" fill={color} />
                </g>
              );
            })}
          </svg>
        ))}
      </div>

      <div className="dc-xmas-frost" aria-hidden="true" />
    </>
  );
}

export default SnowfallEffect;
