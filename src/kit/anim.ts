import { interpolate, Easing } from "remotion";
export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const k = (f: number, a: number, b: number, v0: number, v1: number, e = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
// Deterministic noise (no Math.random in renders)
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const noise1 = (t: number) => { const i = Math.floor(t), f = t - i; const s = f * f * (3 - 2 * f); return rnd(i) * (1 - s) + rnd(i + 1) * s; };
