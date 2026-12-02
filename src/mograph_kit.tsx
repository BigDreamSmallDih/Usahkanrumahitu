import React from 'react';
import {Easing, interpolate} from 'remotion';

export const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

export const EZ = {
  expoPop: Easing.bezier(0.06, 0.96, 0.0, 1.0),
  sharpMax: Easing.bezier(0.42, 0.0, 0.0, 1.0),
  sharpDeep: Easing.bezier(0.42, 0.0, 0.08, 1.0),
  fastGlide: Easing.bezier(0.42, 0.0, 0.1407, 1.0),
  p5Null1: Easing.bezier(0.42, 0.0, 0.1851, 1.0),
  amTail: Easing.bezier(0.42, 0.0, 0.3556, 1.0),
  amMid: Easing.bezier(0.42, 0.0, 0.4388, 1.0),
  amSmooth: Easing.bezier(0.42, 0.0, 0.4984, 1.0),
  amSym: Easing.bezier(0.42, 0.0, 0.58, 1.0),
  whip: Easing.bezier(0.68, 0.0, 0.28, 1.0),
  impactSlam: Easing.bezier(0.0, 1.0, 0.0, 1.0),
  cardUnfold: Easing.bezier(0.34, 0.0, 0.0, 1.0),
  whipExit: Easing.bezier(0.63, 0.0, 0.35, 1.0),
};

/** Additive Keyframe Overlapping untuk gerak multi-arah */
export const add = (
  f: number,
  start: number,
  end: number,
  delta: number,
  easing: (t: number) => number = EZ.amMid
): number => interpolate(f, [start, end], [0, delta], {easing, ...CLAMP});

/** Long-Tail Sharp Easing untuk gerak 1-arah ekor panjang */
export const longTail = (
  f: number,
  start: number,
  durationFrames: number,
  from: number,
  to: number,
  easing: (t: number) => number = EZ.expoPop
): number =>
  interpolate(f, [start, start + durationFrames], [from, to], {easing, ...CLAMP});

export type CamMove = {
  s: number;
  e: number;
  dx?: number;
  dy?: number;
  ds?: number;
  dr?: number;
  drx?: number;
  dry?: number;
  ez?: (t: number) => number;
};

export const evalCam6D = (
  f: number,
  moves: CamMove[],
  base: {x?: number; y?: number; s?: number; rz?: number; rx?: number; ry?: number} = {}
) => {
  let x = base.x ?? 0;
  let y = base.y ?? 0;
  let s = base.s ?? 1;
  let rz = base.rz ?? 0;
  let rx = base.rx ?? 0;
  let ry = base.ry ?? 0;
  for (const m of moves) {
    const ez = m.ez ?? EZ.amMid;
    if (m.dx) x += add(f, m.s, m.e, m.dx, ez);
    if (m.dy) y += add(f, m.s, m.e, m.dy, ez);
    if (m.ds) s += add(f, m.s, m.e, m.ds, ez);
    if (m.dr) rz += add(f, m.s, m.e, m.dr, ez);
    if (m.drx) rx += add(f, m.s, m.e, m.drx, ez);
    if (m.dry) ry += add(f, m.s, m.e, m.dry, ez);
  }
  return {x, y, s, rz, rx, ry};
};

/** Exponential Optical Zoom + Focus-Lock */
export const expZoom = (s0: number, s1: number, p: number): number =>
  s0 * Math.pow(s1 / s0, Math.max(0, Math.min(1, p)));

export const expZoomFocus = (
  x0: number,
  y0: number,
  s0: number,
  x1: number,
  y1: number,
  s1: number,
  p: number
) => {
  const s = expZoom(s0, s1, p);
  const denom = 1 / s1 - 1 / s0;
  const w = Math.abs(denom) < 1e-6 ? p : (1 / s - 1 / s0) / denom;
  return {x: x0 + (x1 - x0) * w, y: y0 + (y1 - y0) * w, s};
};

/** Velocity-Driven Motion Blur berbasis finite-difference */
export const velBlur = (now: number, prev: number, gain = 0.13, maxBlur = 24): number => {
  const b = Math.abs(now - prev) * gain;
  return b < 0.5 ? 0 : Math.min(maxBlur, b);
};

/** Radial Light-Bloom saat perpindahan transisi */
export const beatBloom = (frame: number, peakF: number, halfWidth = 7, maxOpacity = 0.24): number => {
  const dist = Math.abs(frame - peakF);
  if (dist > halfWidth) return 0;
  const x = 1 - dist / halfWidth;
  return maxOpacity * x * x;
};

/** Komponen Kinetic Typography per kata dengan blur-in & settle ekor panjang */
export const KineticVerse: React.FC<{
  lines: string[][];
  f: number;
  startFrame: number;
  accentColor: string;
  textColor?: string;
}> = ({lines, f, startFrame, accentColor, textColor = '#F8F5F0'}) => {
  let wordCounter = 0;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        textAlign: 'center',
      }}
    >
      {lines.map((words, lineIdx) => (
        <div
          key={lineIdx}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '14px 18px',
          }}
        >
          {words.map((word, wIdx) => {
            const idx = wordCounter++;
            const wStart = startFrame + idx * 5;
            const p = interpolate(f, [wStart, wStart + 44], [0, 1], {
              easing: EZ.expoPop,
              ...CLAMP,
            });
            const drift = longTail(f, wStart, 86, 12, 0, EZ.sharpMax);
            const blur = (1 - p) * 14;
            const scale = 0.88 + 0.12 * p;
            const isHighlight = wIdx === words.length - 1 && lineIdx === lines.length - 1;

            return (
              <span
                key={`${lineIdx}-${wIdx}`}
                style={{
                  display: 'inline-block',
                  fontFamily: '"Playfair Display", "Georgia", serif',
                  fontSize: isHighlight ? 64 : 56,
                  fontWeight: isHighlight ? 800 : 600,
                  fontStyle: isHighlight ? 'italic' : 'normal',
                  letterSpacing: '-0.02em',
                  color: isHighlight ? accentColor : textColor,
                  opacity: Math.min(1, p * 2.4),
                  filter: blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : undefined,
                  transform: `translate3d(0, ${drift.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
                  textShadow: '0 8px 28px rgba(0, 0, 0, 0.35)',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
