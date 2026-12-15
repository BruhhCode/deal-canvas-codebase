import { useMemo } from "react";
import "./SnowfallEffect.css";

// Three depth layers: far flakes are small, faint, slow and soft; near
// flakes are larger, brighter and faster. That parallax is what makes the
// snow read as "falling through a space" instead of random dots.
const LAYERS = [
  { count: 22, size: [2, 3.5], opacity: [0.35, 0.55], duration: [16, 24], blur: 0.5 },
  { count: 14, size: [3.5, 5.5], opacity: [0.5, 0.75], duration: [11, 17], blur: 0.3 },
  { count: 6, size: [6, 9], opacity: [0.55, 0.8], duration: [8, 12], blur: 1.4 },
] as const;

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

const rand = (min: number, max: number) => min + Math.random() * (max - min);

type Flake = { key: string; style: React.CSSProperties };

// Built once per mount (this component only ever mounts while the
// Christmas theme is active) rather than re-randomized on every render.
function buildFlakes(): Flake[] {
  return LAYERS.flatMap((layer, li) =>
    Array.from({ length: layer.count }, (_, i) => ({
      key: `${li}-${i}`,
      style: {
        "--dc-x": `${rand(0, 100)}%`,
        "--dc-size": `${rand(layer.size[0], layer.size[1])}px`,
        "--dc-opacity": rand(layer.opacity[0], layer.opacity[1]),
        "--dc-duration": `${rand(layer.duration[0], layer.duration[1])}s`,
        "--dc-delay": `${rand(-24, 0)}s`, // negative = already mid-fall on mount
        "--dc-sway": `${rand(14, 46)}px`,
        "--dc-sway-duration": `${rand(3.5, 6.5)}s`,
        "--dc-blur": `${layer.blur}px`,
      } as React.CSSProperties,
    })),
  );
}

/**
 * Purely decorative Christmas overlay:
 *  - soft, three-layer snowfall (no emoji, no hard outlines)
 *  - a string of twinkling lights draped along the top edge of the viewport
 *  - a gentle frosted glow along the bottom edge
 * Never intercepts clicks (pointer-events: none throughout). Falling snow and
 * the twinkle are disabled under prefers-reduced-motion; the static garland
 * and frost stay. Only rendered while the Christmas theme is active (see
 * useActiveTheme() in lib/site-theme.ts) and lazy-loaded from there so no one
 * outside that theme pays for it.
 */
export function SnowfallEffect() {
  const flakes = useMemo(buildFlakes, []);

  return (
    <>
      <div className="dc-xmas-snow" aria-hidden="true">
        {flakes.map((f) => (
          <span key={f.key} className="dc-xmas-flake" style={f.style}>
            <span />
          </span>
        ))}
      </div>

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
