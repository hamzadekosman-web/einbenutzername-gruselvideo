import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { rnd, noise1 } from "../kit/anim";
export const Vignette: React.FC<{ strength?: number; color?: string }> = ({ strength = 0.45, color = "0,0,0" }) =>
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(${color},0) 55%, rgba(${color},${strength}) 100%)`, pointerEvents: "none" }} />;
export const Grain: React.FC<{ amount?: number }> = ({ amount = 0.07 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: amount, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <svg width="1080" height="1920"><filter id={`g${f % 6}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 6} /></filter><rect width="1080" height="1920" filter={`url(#g${f % 6})`} /></svg>
  </AbsoluteFill>;
};
// Light flicker (candle / failing bulb). Deterministic.
export const Flicker: React.FC<{ amount?: number; from?: number; to?: number }> = ({ amount = 0.35, from = 0, to = 99999 }) => {
  const f = useCurrentFrame(); if (f < from || f > to) return null;
  const v = noise1(f * 0.6) > 0.78 ? amount : noise1(f * 0.3) * amount * 0.25;
  return <AbsoluteFill style={{ background: "#000", opacity: v, pointerEvents: "none" }} />;
};
// Jump-scare flash: 2–4 frames of red/white, place on the stinger frame.
export const Flash: React.FC<{ at: number; color?: string; len?: number }> = ({ at, color = "#b0000a", len = 4 }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [at, at + 1, at + len], [0, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, mixBlendMode: "screen" }} /> : null;
};
// RGB split + jitter for monster reveals.
export const Glitch: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame(); const on = f >= from && f <= to; const d = on ? (rnd(f) - 0.5) * 24 : 0;
  return <AbsoluteFill>{on && <AbsoluteFill style={{ transform: `translateX(${d}px)`, opacity: 0.5, filter: "hue-rotate(-40deg) saturate(3)", mixBlendMode: "screen" }}>{children}</AbsoluteFill>}<AbsoluteFill>{children}</AbsoluteFill></AbsoluteFill>;
};
export const Darken: React.FC<{ v: number }> = ({ v }) => <AbsoluteFill style={{ background: "#000", opacity: v, pointerEvents: "none" }} />;
// Wraps a shot: short fade in/out for dissolves (time jumps). Hard cuts: fade=0.
export const Shot: React.FC<{ dur: number; fadeIn?: number; fadeOut?: number; children: React.ReactNode }> = ({ dur, fadeIn = 0, fadeOut = 0, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(fadeIn ? interpolate(f, [0, fadeIn], [0, 1], { extrapolateRight: "clamp" }) : 1, fadeOut ? interpolate(f, [dur - fadeOut, dur], [1, 0], { extrapolateLeft: "clamp" }) : 1);
  return <AbsoluteFill style={{ opacity: o, background: "#000" }}>{children}</AbsoluteFill>;
};
