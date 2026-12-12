import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { TITLE_FONT as fontFamily } from "../fonts";
import shots from "../data/shots.json";
const CAPY: Record<string, number> = { intro_wheels: 1720, cards_vortex: 1720, cards_final: 1740, phone: 1250, brother_whisper: 1560 };
export type Word = { w: string; s: number; e: number; hot?: "r" | "b" | boolean };
// Karaoke-Untertitel: Wörter erscheinen nacheinander; ganze Zeile bleibt bis zum Zeilenende stehen.
export const chunk = (words: Word[], max = 6) => {
  const out: Word[][] = []; let cur: Word[] = [];
  for (let i = 0; i < words.length; i++) { const w = words[i]; cur.push(w); const nxt = words[i + 1];
    if (cur.length >= max || /[.!?:“]$/.test(w.w) || (nxt && nxt.s - w.e > 0.15)) { out.push(cur); cur = []; } }
  if (cur.length) out.push(cur); return out;
};
export const Captions: React.FC<{ words: Word[]; upper?: boolean; hotColor?: string; y?: number; max?: number }> = ({ words, y = 1250, max = 6 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const chunks = chunk(words, max);
  const sh = (shots as any[]).find((s) => f >= s.from && f < s.from + s.dur); const yy = (sh && CAPY[sh.key]) ?? y;
  const c = chunks.find((ch, i) => t >= ch[0].s - 0.03 && t < Math.min(chunks[i + 1]?.[0].s ?? 1e9, ch[ch.length - 1].e + 0.35));
  if (!c) return null;
  const pop = interpolate(t - c[0].s, [0, 0.1], [0.9, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: yy, width: "100%", textAlign: "center", padding: "0 80px", boxSizing: "border-box", transform: `scale(${pop})` }}>
      <span style={{ fontFamily, fontWeight: 700, fontSize: 84, lineHeight: 1.08, letterSpacing: 1, textShadow: "0 6px 0 rgba(0,0,0,0.9), 0 0 20px rgba(0,0,0,0.9)" }}>
        {c.map((w, i) => { if (t < w.s - 0.02) return null; const col = w.hot === "r" ? "#ff2d38" : w.hot === "b" ? "#4fb3ff" : "#ffffff";
          return <span key={i} style={{ color: col }}>{w.w.toUpperCase() + " "}</span>; })}
      </span>
    </div>
  </AbsoluteFill>;
};
