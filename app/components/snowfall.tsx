import type { CSSProperties } from 'react';

/** How many logos fall at once. */
const flakeCount = 28;

/**
 * A deterministic generator of numbers in [0, 1) (mulberry32), so the prerendered page and the hydrated one draw the
 * same flakes.
 */
function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Flake = {
  left: number;
  size: number;
  fall: number;
  delay: number;
  sway: number;
  swayTime: number;
  spin: number;
  opacity: number;
};

const flakes: readonly Flake[] = (() => {
  const next = random(0x79b1);
  return Array.from({ length: flakeCount }, () => {
    const depth = next();
    return {
      left: next() * 100,
      // Nearer flakes are larger, fall faster and are more opaque.
      size: 10 + depth * 30,
      fall: 26 - depth * 12 + next() * 4,
      delay: -next() * 30,
      sway: 12 + next() * 28,
      swayTime: 4 + next() * 4,
      spin: (next() < 0.5 ? -1 : 1) * (14 + next() * 16),
      opacity: 0.35 + depth * 0.45,
    };
  });
})();

/**
 * Yukibana logos falling as snowflakes, 10 to 40 px wide, in a layer fixed behind the page's content that takes no
 * pointer events and is hidden from assistive technology. Nothing is drawn when the visitor asks for reduced motion.
 */
export function Snowfall() {
  return (
    <div aria-hidden className="yk-snowfall">
      {flakes.map((flake, index) => (
        <span
          key={index}
          className="yk-snowfall__flake"
          style={
            {
              left: `${flake.left}%`,
              '--size': `${flake.size}px`,
              '--fall': `${flake.fall}s`,
              '--delay': `${flake.delay}s`,
              '--sway': `${flake.sway}px`,
              '--sway-time': `${flake.swayTime}s`,
              '--spin': `${flake.spin}s`,
              opacity: flake.opacity,
            } as CSSProperties
          }
        >
          <img src="/logo.svg" alt="" width={flake.size} height={flake.size} decoding="async" />
        </span>
      ))}
    </div>
  );
}
