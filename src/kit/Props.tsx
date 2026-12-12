import React from "react";
import { useCurrentFrame } from "remotion";
import { P } from "./palette";
export const House: React.FC<{ x: number; y: number; s?: number; lit?: boolean; wall?: string; roof?: string; snowRoof?: boolean; doorOpen?: number }> = ({ x, y, s = 1, lit = true, wall = "#3a4570", roof = "#1f2747", snowRoof = true, doorOpen = 0 }) =>
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-220} y={-380} width={440} height={380} fill={wall} />
    <polygon points="-260,-370 0,-560 260,-370" fill={snowRoof ? "#dfe6fb" : roof} /><polygon points="-240,-370 0,-530 240,-370" fill={roof} opacity={snowRoof ? 0.0 : 1} />
    {[-130, 130].map((wx) => <g key={wx}><rect x={wx - 50} y={-310} width={100} height={100} fill={lit ? P.warm : "#11182e"} /><line x1={wx} y1={-310} x2={wx} y2={-210} stroke="#2a2a2a" strokeWidth={6} /><line x1={wx - 50} y1={-260} x2={wx + 50} y2={-260} stroke="#2a2a2a" strokeWidth={6} />{lit && <rect x={wx - 90} y={-350} width={180} height={180} fill="rgba(255,190,90,0.12)" />}</g>)}
    <rect x={-55} y={-170} width={110} height={170} fill="#120d0a" />
    <rect x={-55} y={-170} width={110 * (1 - doorOpen)} height={170} fill={P.wood} />
  </g>;
export const WindowFrame: React.FC<{ x: number; y: number; w?: number; h?: number; curtain?: string; open?: number; children?: React.ReactNode }> = ({ x, y, w = 420, h = 520, curtain = "#b3262b", open = 0.5, children }) =>
  <g transform={`translate(${x},${y})`}>
    <defs><clipPath id={`wclip${x}${y}`}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath></defs>
    <rect x={-w / 2 - 20} y={-h / 2 - 20} width={w + 40} height={h + 40} fill="#2a1a10" />
    <g clipPath={`url(#wclip${x}${y})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} fill={P.night1} />{children}</g>
    <line x1={0} y1={-h / 2} x2={0} y2={h / 2} stroke="#2a1a10" strokeWidth={10} />
    <rect x={-w / 2 - 40} y={-h / 2 - 30} width={(w / 2 + 40) * (1 - open)} height={h + 60} fill={curtain} />
    <rect x={w / 2 + 40 - (w / 2 + 40) * (1 - open)} y={-h / 2 - 30} width={(w / 2 + 40) * (1 - open)} height={h + 60} fill={curtain} />
  </g>;
// Curtain with a monster silhouette pressed behind it (Krampus-style shadow reveal)
export const ShadowCurtain: React.FC<{ x: number; y: number; w?: number; h?: number; shadow?: React.ReactNode; glow?: number }> = ({ x, y, w = 560, h = 700, shadow, glow = 1 }) =>
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`rgba(230,80,80,${0.75 * glow})`} />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-w / 2 + i * (w / 9)} y={-h / 2} width={6} height={h} fill="rgba(90,10,10,0.35)" />)}
    <g opacity={0.85}>{shadow}</g>
  </g>;
export const Candle: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame(); const fl = 1 + Math.sin(f / 3) * 0.08;
  return <g transform={`translate(${x},${y}) scale(${s})`}><circle cx={0} cy={-80} r={160 * fl} fill="rgba(255,200,110,0.18)" /><rect x={-14} y={-60} width={28} height={70} fill="#f2ead6" /><ellipse cx={0} cy={-78} rx={10} ry={20 * fl} fill="#ffcc55" /></g>;
};
export const Lantern: React.FC<{ x: number; y: number }> = ({ x, y }) =>
  <g transform={`translate(${x},${y})`}><circle r={90} fill="rgba(255,190,90,0.2)" /><rect x={-16} y={-24} width={32} height={44} fill={P.warm} stroke="#333" strokeWidth={4} /></g>;
export const Footprints: React.FC<{ x: number; y: number; n?: number; hoof?: boolean; blood?: boolean }> = ({ x, y, n = 5, hoof, blood }) =>
  <g>{Array.from({ length: n }).map((_, i) => <g key={i} transform={`translate(${x + (i % 2) * 50},${y - i * 90})`}>
    {hoof ? <><ellipse cx={-9} cy={0} rx={9} ry={16} fill={blood ? P.blood : "#7d88a8"} /><ellipse cx={9} cy={0} rx={9} ry={16} fill={blood ? P.blood : "#7d88a8"} /></> : <ellipse rx={14} ry={24} fill={blood ? P.blood : "#7d88a8"} />}</g>)}</g>;
// Blood kit — cartoon blood, dark red, never gore-realistic.
export const BloodDrip: React.FC<{ x: number; y: number; len?: number; start?: number; w?: number }> = ({ x, y, len = 220, start = 0, w = 22 }) => {
  const f = useCurrentFrame(); const t = Math.max(0, Math.min(1, (f - start) / 40)); const L = len * t;
  return <g><rect x={x - w / 2} y={y} width={w} height={L} rx={w / 2} fill={P.blood} /><circle cx={x} cy={y + L} r={w * 0.75} fill={P.bloodHi} /></g>;
};
export const Handprint: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string }> = ({ x, y, s = 1, rot = 0, color = P.blood }) =>
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} fill={color} opacity={0.9}>
    <ellipse cx={0} cy={0} rx={48} ry={56} />{[-38, -14, 12, 36].map((fx, i) => <rect key={i} x={fx - 10} y={-130 + Math.abs(i - 1.5) * 12} width={20} height={90} rx={10} />)}<rect x={40} y={-10} width={60} height={20} rx={10} transform="rotate(-35 40 0)" />
  </g>;
export const ClawMarks: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) =>
  <g transform={`translate(${x},${y}) scale(${s})`}>{[0, 40, 80].map((d) => <path key={d} d={`M${d} 0 Q ${d + 30} 120 ${d + 10} 260`} stroke={P.blood} strokeWidth={14} fill="none" strokeLinecap="round" />)}</g>;
