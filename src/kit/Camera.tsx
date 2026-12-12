import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ease, noise1 } from "./anim";
// Camera keys: frame (relative to beat start), zoom, x/y = focus point in 1080x1920 space.
export type CamKey = { f: number; zoom: number; x: number; y: number };
export const Camera: React.FC<{ keys: CamKey[]; shake?: { from: number; to: number; amp: number }[]; children: React.ReactNode }> = ({ keys, shake = [], children }) => {
  const f = useCurrentFrame();
  const fs = keys.map((q) => q.f);
  const pick = (p: keyof CamKey) => keys.length === 1 ? keys[0][p] : interpolate(f, fs, keys.map((q) => q[p]), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const z = pick("zoom"), x = pick("x"), y = pick("y");
  let sx = 0, sy = 0, rot = 0;
  for (const s of shake) if (f >= s.from && f <= s.to) {
    const d = 1 - (f - s.from) / Math.max(1, s.to - s.from);
    sx += (noise1(f * 0.9) - 0.5) * 2 * s.amp * d; sy += (noise1(f * 0.9 + 50) - 0.5) * 2 * s.amp * d; rot += (noise1(f * 0.7 + 99) - 0.5) * s.amp * 0.02 * d;
  }
  const tx = 540 - x * z + sx, ty = 960 - y * z + sy;
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
    <div style={{ position: "absolute", width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${tx}px,${ty}px) scale(${z}) rotate(${rot}deg)` }}>{children}</div>
  </div>;
};
// Typical moves (move ~1s, then hold) — compose these in scenes.
export const push = (x: number, y: number, z0 = 1, z1 = 1.12, dur = 90): CamKey[] => [{ f: 0, zoom: z0, x, y }, { f: dur, zoom: z1, x, y }];
export const pan = (x0: number, x1: number, y: number, z = 1.1, dur = 90): CamKey[] => [{ f: 0, zoom: z, x: x0, y }, { f: dur, zoom: z, x: x1, y }];
export const snapZoom = (x: number, y: number, z0: number, z1: number, at = 0, len = 8): CamKey[] => [{ f: at, zoom: z0, x, y }, { f: at + len, zoom: z1, x, y }];
