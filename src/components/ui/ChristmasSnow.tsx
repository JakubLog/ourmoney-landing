import type { CSSProperties } from 'react';

const FLAKE_COUNT = 36;

// Deterministyczny generator (LCG): kazdy render daje ten sam uklad platkow,
// wiec statyczny HTML z ISR sie nie zmienia, a komponent nie potrzebuje JS w przegladarce
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const random = createRandom(2412);
const FLAKES = Array.from({ length: FLAKE_COUNT }, () => {
  const duration = 9 + random() * 9;
  return {
    '--x': `${(random() * 100).toFixed(2)}%`,
    '--size': `${(3 + random() * 5).toFixed(1)}px`,
    '--opacity': (0.35 + random() * 0.5).toFixed(2),
    '--drift': `${((random() - 0.5) * 80).toFixed(0)}px`,
    '--duration': `${duration.toFixed(1)}s`,
    // Ujemne opoznienie: platek startuje w losowym miejscu swojej trasy
    '--delay': `${(-random() * duration).toFixed(1)}s`,
  } as CSSProperties;
});

// Padajacy snieg nad cala strona, renderowany przez layout tylko w motywie
// swiatecznym. Czysty CSS, style w globals.css (.snow)
export function ChristmasSnow() {
  return (
    <div className="snow" aria-hidden="true">
      {FLAKES.map((style, i) => (
        <span key={i} className="snow__flake" style={style} />
      ))}
    </div>
  );
}
