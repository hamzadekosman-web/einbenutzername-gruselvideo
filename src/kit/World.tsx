import React from "react";
import { useCurrentFrame } from "remotion";
import { P } from "./palette";
import { rnd } from "./anim";
// All world pieces are SVG <g> groups drawn in a 1080x1920 viewBox. Wrap them in <Stage>.
export const Stage: React.FC<{ children: React.ReactNode; w?: number; h?: number }> = ({ children, w = 1080, h = 1920 }) =>
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>;

export const NightSky: React.FC<{ top?: string; bottom?: string; stars?: boolean; id?: string }> = ({ top = P.night0, bottom = P.night2, stars = true, id = "sky" }) => {
  const f = useCurrentFrame();
  return <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient></defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill={`url(#${id})`} />
    {stars && Array.from({ length: 60 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 99) * 900} r={1 + rnd(i + 7) * 2} fill="#dfe6ff" opacity={0.25 + 0.5 * Math.abs(Math.sin(f / 20 + i))} />)}
  </g>;
};
export const Moon: React.FC<{ x?: number; y?: number; r?: number; blood?: boolean }> = ({ x = 820, y = 260, r = 60, blood }) =>
  <g><circle cx={x} cy={y} r={r * 3} fill={blood ? "rgba(200,30,20,0.18)" : P.moonGlow} /><circle cx={x} cy={y} r={r} fill={blood ? "#d8452f" : P.moon} /></g>;
export const Mountains: React.FC<{ y?: number; color?: string; snow?: boolean; seed?: number }> = ({ y = 900, color = "#3a4f8f", snow = true, seed = 1 }) => {
  const pts: string[] = []; for (let i = 0; i <= 8; i++) pts.push(`${-200 + i * 185},${y - 120 - rnd(i + seed) * 380}`);
  return <g><polygon points={`-200,${y + 200} ${pts.join(" ")} 1300,${y + 200}`} fill={color} />
    {snow && pts.map((p, i) => { const [px, py] = p.split(",").map(Number); return <polygon key={i} points={`${px - 50},${py + 70} ${px},${py} ${px + 50},${py + 70}`} fill="#dfe6fb" opacity={0.85} />; })}</g>;
};
export const PineRow: React.FC<{ y?: number; color?: string; count?: number; scale?: number; seed?: number }> = ({ y = 1000, color = "#22325f", count = 14, scale = 1, seed = 3 }) =>
  <g>{Array.from({ length: count }).map((_, i) => { const x = -60 + i * (1200 / count) + rnd(i + seed) * 40; const h = (140 + rnd(i * 3 + seed) * 120) * scale;
    return <polygon key={i} points={`${x},${y - h} ${x - h * 0.28},${y} ${x + h * 0.28},${y}`} fill={color} />; })}</g>;
export const Ground: React.FC<{ y?: number; color?: string }> = ({ y = 1300, color = P.ground }) => <rect x={-400} y={y} width={1880} height={1400} fill={color} />;
export const Water: React.FC<{ y?: number }> = ({ y = 1200 }) => {
  const f = useCurrentFrame();
  return <g><rect x={-400} y={y} width={1880} height={1400} fill={P.water} />
    {Array.from({ length: 40 }).map((_, i) => <rect key={i} x={rnd(i) * 1080 + Math.sin(f / 25 + i) * 14} y={y + 20 + rnd(i + 5) * 650} width={20 + rnd(i + 2) * 60} height={3} rx={2} fill={P.waterHi} opacity={0.25 + 0.3 * Math.abs(Math.sin(f / 18 + i))} />)}</g>;
};
export const Fog: React.FC<{ y?: number; opacity?: number }> = ({ y = 1150, opacity = 1 }) => {
  const f = useCurrentFrame();
  return <g opacity={opacity}>{[0, 1, 2].map((i) => <ellipse key={i} cx={540 + Math.sin(f / 90 + i * 2) * 220} cy={y + i * 70} rx={900} ry={90} fill={P.fog} />)}</g>;
};
export const Snow: React.FC<{ n?: number; speed?: number; wind?: number }> = ({ n = 90, speed = 3, wind = 1 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const y = (rnd(i) * 1920 + f * speed * (0.6 + rnd(i + 3))) % 1980 - 30; const x = (rnd(i + 9) * 1080 + Math.sin(f / 30 + i) * 20 + f * wind) % 1120 - 20;
    return <circle key={i} cx={x} cy={y} r={2 + rnd(i + 4) * 4} fill={P.snow} opacity={0.8} />; })}</g>;
};
export const Rain: React.FC<{ n?: number }> = ({ n = 120 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const y = (rnd(i) * 1920 + f * 40) % 2000 - 60; const x = rnd(i + 9) * 1180 - 50;
    return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 46} stroke="#9fb4e6" strokeWidth={2} opacity={0.35} />; })}</g>;
};
// Warm interior wall (the "safe / present-day" frame used for grandma scenes)
export const Interior: React.FC<{ tone?: "warm" | "dark"; lamp?: boolean }> = ({ tone = "warm", lamp = true }) =>
  <g><rect x={-400} y={-400} width={1880} height={2720} fill={tone === "warm" ? P.lampRoom : "#1b120d"} />
    <rect x={-400} y={1250} width={1880} height={1200} fill={tone === "warm" ? "#7a3f22" : "#120b07"} />
    {lamp && <g><line x1={540} y1={-50} x2={540} y2={260} stroke="#222" strokeWidth={6} /><path d="M440 330 L640 330 L590 260 L490 260Z" fill="#2f6f5d" />
      <ellipse cx={540} cy={330} rx={300} ry={140} fill="rgba(255,220,140,0.25)" /></g>}</g>;
