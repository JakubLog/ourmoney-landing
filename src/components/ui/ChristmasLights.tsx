import type { CSSProperties } from 'react';

const SWAGS = 3;
// Zwis girlandy w px. Krzywa Beziera z punktem kontrolnym na 2*SAG ma
// w polowie przesla dokladnie SAG, a jej punkty leza na paraboli 4*SAG*t*(1-t) -
// z tego samego wzoru liczymy pozycje lampek, wiec wisza rowno na kablu.
const SAG = 14;
const BULB_STEPS = [0.2, 0.4, 0.6, 0.8];
const COLORS = ['text-accent', 'text-festive-red', 'text-festive-gold', 'text-white'];

const WIRE_PATH = Array.from(
  { length: SWAGS },
  (_, i) => `Q${i * 100 + 50} ${SAG * 2} ${(i + 1) * 100} 0`,
).join(' ');

const BULBS = Array.from({ length: SWAGS }).flatMap((_, swag) =>
  BULB_STEPS.map((t) => ({
    left: `${(((swag + t) / SWAGS) * 100).toFixed(2)}%`,
    top: `${(4 * SAG * t * (1 - t)).toFixed(1)}px`,
  })),
);

// Girlanda lampek wiszaca na gornej krawedzi karty (CTABanner).
// Tylko CSS/SVG, bez JS; migotanie (.xmas-bulb) wylacza prefers-reduced-motion.
export function ChristmasLights({ className }: { className?: string }) {
  return (
    <div className={`pointer-events-none h-8 ${className ?? ''}`} aria-hidden="true">
      <svg
        viewBox={`0 0 ${SWAGS * 100} 20`}
        preserveAspectRatio="none"
        overflow="visible"
        className="absolute inset-x-0 top-0 h-5 w-full"
      >
        <path
          d={`M0 0 ${WIRE_PATH}`}
          fill="none"
          className="stroke-white/35"
          strokeWidth={1.25}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {BULBS.map((bulb, i) => (
        <span
          key={i}
          className={`absolute flex -translate-x-1/2 flex-col items-center ${COLORS[i % COLORS.length]}`}
          style={{ left: bulb.left, top: bulb.top }}
        >
          <span className="h-1 w-1.5 rounded-sm bg-white/40" />
          <span
            className="xmas-bulb h-3 w-2 rounded-full"
            style={{ '--delay': `${(-(i * 0.7) % 2.4).toFixed(1)}s` } as CSSProperties}
          />
        </span>
      ))}
    </div>
  );
}
