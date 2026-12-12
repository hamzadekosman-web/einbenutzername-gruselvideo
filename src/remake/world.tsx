import React from "react";
import { useCurrentFrame, AbsoluteFill, interpolate } from "remotion";
import { rnd } from "../kit/anim";
import { Snow } from "../kit/World";
import { TITLE_FONT } from "../fonts";
import { Lamppost } from "./chars";

export type Lights = "multi" | "red" | "white";
const MULTI = ["#ff3b3b", "#3bd16a", "#3b8bff", "#ffd23b", "#ffffff", "#ff7ad9"];
const INK = "#0d0d12";

// Lichterkette entlang eines Polygonzugs
export const LightString: React.FC<{ pts: number[][]; mode: Lights; gap?: number; r?: number; seed?: number; closed?: boolean }> = ({ pts, mode, gap = 34, r = 9, seed = 0, closed }) => {
  const f = useCurrentFrame(); const P = closed ? [...pts, pts[0]] : pts; const dots: React.ReactNode[] = []; let n = seed;
  for (let i = 0; i < P.length - 1; i++) { const [x1, y1] = P[i], [x2, y2] = P[i + 1]; const L = Math.hypot(x2 - x1, y2 - y1); const k = Math.max(1, Math.round(L / gap));
    for (let j = 0; j < k; j++) { const t = j / k, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; n++;
      const c = mode === "multi" ? MULTI[n % MULTI.length] : mode === "red" ? "#ff2a2a" : "#fff6dc";
      const tw = 0.75 + 0.25 * Math.sin(f / 6 + n * 1.7);
      dots.push(<g key={n}><circle cx={x} cy={y} r={r * 2.3} fill={c} opacity={0.22 * tw} /><circle cx={x} cy={y} r={r} fill={c} opacity={tw} /></g>); } }
  return <g>{dots}</g>;
};

export const Sky: React.FC<{ mode?: Lights; moon?: boolean }> = ({ mode = "multi", moon }) => <g>
  <defs><linearGradient id={`sky${mode}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0e22" /><stop offset="1" stopColor={mode === "red" ? "#2a1430" : "#1c2550"} /></linearGradient>
    <radialGradient id="redglow" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stopColor="rgba(220,30,50,0.55)" /><stop offset="1" stopColor="rgba(220,30,50,0)" /></radialGradient></defs>
  <rect x={-600} y={-600} width={2280} height={3120} fill={`url(#sky${mode})`} />
  {mode === "red" && <ellipse cx={540} cy={520} rx={900} ry={700} fill="url(#redglow)" />}
  {moon && <g><circle cx={830} cy={260} r={200} fill="rgba(230,235,255,0.12)" /><circle cx={830} cy={260} r={95} fill="#eef1ff" /></g>}
</g>;

const Tree: React.FC<{ x: number; y: number; s?: number; mode: Lights }> = ({ x, y, s = 1, mode }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-20} y={-60} width={40} height={60} fill="#3a2414" />
  {[0, 1, 2].map((i) => <polygon key={i} points={`0,${-560 + i * 140} ${-200 + i * -20},${-200 + i * 140} ${200 + i * 20},${-200 + i * 140}`} fill={["#1f5a3a", "#1a4f33", "#16452c"][i]} stroke={INK} strokeWidth={6} />)}
  <LightString mode={mode} pts={[[-120, -320], [110, -380]]} gap={36} r={8} seed={3} /><LightString mode={mode} pts={[[-170, -190], [160, -250]]} gap={36} r={8} seed={7} />
  <LightString mode={mode} pts={[[-210, -60], [210, -110]]} gap={36} r={8} seed={11} />
  <polygon points="0,-610 14,-580 46,-580 20,-560 30,-528 0,-548 -30,-528 -20,-560 -46,-580 -14,-580" fill={mode === "red" ? "#ff3030" : "#ffd23b"} />
</g>;
const CandyCane: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M0 0 L0 -170 Q0 -220 40 -220 Q80 -220 80 -180" stroke="#f4f4f4" strokeWidth={22} fill="none" strokeLinecap="round" />
  <path d="M0 0 L0 -170 Q0 -220 40 -220 Q80 -220 80 -180" stroke="#d1222c" strokeWidth={22} fill="none" strokeLinecap="round" strokeDasharray="14 16" /></g>;
const Reindeer: React.FC<{ x: number; y: number; s?: number; mode: Lights }> = ({ x, y, s = 1, mode }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <LightString mode={mode} gap={26} r={6} seed={20} pts={[[-60, 0], [-50, -110], [70, -110], [80, 0]]} />
  <LightString mode={mode} gap={26} r={6} seed={26} pts={[[-60, -110], [-110, -120], [-150, -200], [-120, -230], [-90, -180], [-60, -110]]} />
  <LightString mode={mode} gap={26} r={6} seed={33} pts={[[-130, -220], [-170, -300], [-120, -280], [-100, -330]]} /></g>;
export const Fence: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => <g transform={`translate(${x},${y})`}>
  <rect x={0} y={-90} width={w} height={14} fill="#e8ecf4" /><rect x={0} y={-40} width={w} height={14} fill="#e8ecf4" />
  {Array.from({ length: Math.floor(w / 40) }).map((_, i) => <polygon key={i} points={`${i * 40 + 6},0 ${i * 40 + 6},-120 ${i * 40 + 18},-140 ${i * 40 + 30},-120 ${i * 40 + 30},0`} fill="#f4f6fa" stroke="#9aa3b8" strokeWidth={3} />)}</g>;
export const Drain: React.FC<{ x: number; y: number; glow?: number }> = ({ x, y, glow = 0 }) => <g transform={`translate(${x},${y})`}>
  <rect x={-90} y={-26} width={180} height={52} rx={6} fill="#2a2d38" stroke={INK} strokeWidth={6} />
  {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={-78 + i * 24} y={-18} width={10} height={36} fill="#0b0c10" />)}
  {glow > 0 && <ellipse cx={0} cy={0} rx={160} ry={50} fill={`rgba(120,190,255,${0.25 * glow})`} />}</g>;

// Das Haus mit Vorgarten, Gehweg, Straße. Bodenlinie Gehweg y≈1430.
export const HouseScene: React.FC<{ mode: Lights; children?: React.ReactNode; front?: React.ReactNode; noTree?: boolean; reindeer?: boolean; fence?: boolean; lamp?: boolean; moon?: boolean; bones?: number }> = ({ mode, children, front, noTree, reindeer = true, fence = true, lamp = true, moon, bones = 0 }) => {
  const f = useCurrentFrame();
  const yard = mode === "red" ? "#cdb2c8" : "#cdd6ee", walk = mode === "red" ? "#8c8aa8" : "#9aa3bd";
  const win = (x: number, y: number, w: number, h: number, seed: number) => <g key={seed}><rect x={x} y={y} width={w} height={h} fill={mode === "red" ? "#2a1a2e" : "#1c2540"} stroke={INK} strokeWidth={6} />
    <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={INK} strokeWidth={5} /><line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke={INK} strokeWidth={5} />
    {mode !== "multi" && <rect x={x + 6} y={y + 6} width={w - 12} height={h - 12} fill={mode === "red" ? "rgba(255,40,40,0.15)" : "rgba(255,230,170,0.25)"} />}
    <LightString mode={mode} closed pts={[[x - 8, y - 8], [x + w + 8, y - 8], [x + w + 8, y + h + 8], [x - 8, y + h + 8]]} seed={seed} /></g>;
  return <g>
    <Sky mode={mode} moon={moon} />
    {/* Haus */}
    <rect x={110} y={600} width={860} height={720} fill="#3c4a6c" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 16 }).map((_, i) => <line key={i} x1={112} y1={640 + i * 44} x2={968} y2={640 + i * 44} stroke="rgba(0,0,0,0.18)" strokeWidth={4} />)}
    <rect x={740} y={250} width={90} height={230} fill="#7a2a24" stroke={INK} strokeWidth={7} /><rect x={725} y={240} width={120} height={30} fill="#eef2fb" />
    <polygon points="60,620 540,230 1020,620" fill="#232a45" stroke={INK} strokeWidth={8} /><polyline points="60,620 540,230 1020,620" fill="none" stroke="#e6ecfa" strokeWidth={14} />
    <circle cx={540} cy={470} r={62} fill="#141a2e" stroke={INK} strokeWidth={7} />
    <LightString mode={mode} pts={[[70, 610], [540, 240], [1010, 610]]} gap={32} r={10} />
    <LightString mode={mode} closed pts={Array.from({ length: 16 }).map((_, i) => [540 + Math.cos(i / 16 * Math.PI * 2) * 80, 470 + Math.sin(i / 16 * Math.PI * 2) * 80])} gap={30} />
    <LightString mode={mode} pts={[[110, 640], [970, 640]]} gap={34} seed={5} />
    {win(190, 700, 170, 150, 40)}{win(720, 700, 170, 150, 60)}{win(170, 960, 190, 170, 80)}{win(720, 960, 190, 170, 100)}
    <rect x={470} y={1080} width={140} height={240} fill="#a8222a" stroke={INK} strokeWidth={7} /><circle cx={585} cy={1200} r={9} fill="#e0b23a" />
    <circle cx={540} cy={1150} r={46} fill="none" stroke="#2f7a3a" strokeWidth={22} /><circle cx={540} cy={1112} r={9} fill="#d1222c" />
    <LightString mode={mode} pts={[[458, 1320], [458, 1068], [622, 1068], [622, 1320]]} seed={120} />
    {/* Vorgarten */}
    <rect x={-400} y={1310} width={1880} height={130} fill={yard} />
    {!noTree && <Tree x={70} y={1340} s={0.95} mode={mode} />}
    {reindeer && <><Reindeer x={330} y={1400} s={0.7} mode={mode} /><Reindeer x={820} y={1400} s={0.65} mode={mode} /></>}
    <CandyCane x={420} y={1420} s={0.8} /><CandyCane x={660} y={1420} s={0.8} /><CandyCane x={960} y={1420} s={0.7} />
    {fence && <Fence x={880} y={1430} w={400} />}
    {/* Gehweg + Straße */}
    <rect x={-400} y={1430} width={1880} height={160} fill={walk} /><rect x={-400} y={1430} width={1880} height={10} fill="rgba(0,0,0,0.2)" />
    {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={i * 260 - 40} y1={1440} x2={i * 260 - 70} y2={1590} stroke="rgba(0,0,0,0.15)" strokeWidth={5} />)}
    <rect x={-400} y={1590} width={1880} height={36} fill="#6d7290" /><rect x={-400} y={1626} width={1880} height={900} fill="#23263a" />
    <Drain x={200} y={1608} />
    {lamp && <Lamppost x={1000} y={1520} s={1} />}
    {bones > 0 && Array.from({ length: 40 }).map((_, i) => { const px = rnd(i) * 1080, py = 1320 + rnd(i + 5) * 260, fall = Math.max(0, 1 - bones) * (600 + rnd(i) * 400);
      return <g key={i} transform={`translate(${px},${py - fall}) rotate(${rnd(i + 2) * 360 + f * 4 * (1 - bones)})`}><rect x={-30} y={-6} width={60} height={12} fill="#efe8d6" /><circle cx={-30} cy={-8} r={9} fill="#efe8d6" /><circle cx={-30} cy={8} r={9} fill="#efe8d6" /><circle cx={30} cy={-8} r={9} fill="#efe8d6" /><circle cx={30} cy={8} r={9} fill="#efe8d6" /></g>; })}
    {children}
    {front}
    <Snow n={70} speed={2.2} wind={0.6} />
  </g>;
};

// Leere Straße in Zentralperspektive
export const StreetPerspective: React.FC<{ red?: boolean; children?: React.ReactNode }> = ({ red = true, children }) => <g>
  <rect x={-600} y={-600} width={2280} height={3120} fill="#0c1024" />
  <rect x={-600} y={-200} width={2280} height={1050} fill="#0f142c" />
  {[-1, 1].map((d) => <g key={d}>{Array.from({ length: 9 }).map((_, i) => { const t = i / 9, x = 540 + d * (560 - t * 480), sc = 1 - t * 0.85, h = 340 * sc;
    return <g key={i}><rect x={x - (d > 0 ? 0 : 160 * sc)} y={860 - h} width={160 * sc} height={h} fill="#05060c" /><polygon points={`${x - (d > 0 ? 0 : 160 * sc)},${860 - h} ${x + 80 * sc * d + (d > 0 ? 0 : -0)},${860 - h - 90 * sc} ${x + (d > 0 ? 160 * sc : 0)},${860 - h}`} fill="#05060c" />
      <rect x={x + d * 10 * sc} y={860 - 260 * sc} width={8 * sc} height={260 * sc} fill="#05060c" /><circle cx={x + d * 14 * sc} cy={860 - 265 * sc} r={14 * sc} fill="#ffe3a0" opacity={0.8} /></g>; })}</g>)}
  {Array.from({ length: 14 }).map((_, i) => <polygon key={i} points={`${380 + i * 24},860 ${370 + i * 24},${800 - rnd(i) * 60} ${392 + i * 24},860`} fill="#05060c" />)}
  <polygon points="-300,1920 470,860 610,860 1380,1920" fill="#454a68" />
  <polygon points="-600,1920 -300,1920 470,860 440,860" fill="#7c80a0" /><polygon points="1380,1920 1680,1920 640,860 610,860" fill="#7c80a0" />
  {Array.from({ length: 7 }).map((_, i) => { const t = Math.pow(i / 7, 1.6); const y = 870 + t * 1100; return <rect key={i} x={538 - t * 14} y={y} width={4 + t * 28} height={20 + t * 120} fill="#d8dcef" opacity={0.8} />; })}
  {red && <><polygon points="-300,1920 300,900 420,900 0,1920" fill="rgba(220,40,80,0.18)" /><polygon points="1380,1920 780,900 660,900 1080,1920" fill="rgba(140,60,200,0.16)" /></>}
  {children}
  <Snow n={70} speed={2} wind={0.4} />
</g>;

// Hausdach-Nahaufnahme (rotes Giebel-Dreieck, Schornstein)
export const RoofClose: React.FC<{ children?: React.ReactNode; mode?: Lights }> = ({ children, mode = "red" }) => <g>
  <Sky mode={mode} />
  <rect x={820} y={600} width={150} height={420} fill="#8a2c26" stroke={INK} strokeWidth={8} /><rect x={800} y={590} width={190} height={40} fill="#eef2fb" />
  <polygon points="-300,1250 540,1000 1380,1250 1380,2000 -300,2000" fill="#232a45" />
  <rect x={-300} y={1040} width={1680} height={50} fill="#eef2fb" />
  <polygon points="200,1900 540,1080 880,1900" fill="#2a3352" stroke={INK} strokeWidth={8} />
  <circle cx={540} cy={1560} r={110} fill="#0f1426" stroke={INK} strokeWidth={8} />
  <LightString mode={mode} pts={[[190, 1900], [540, 1070], [890, 1900]]} gap={40} r={13} />
  <LightString mode={mode} pts={[[-300, 1040], [1380, 1040]]} gap={44} r={12} seed={9} />
  {children}
  <Snow n={60} speed={2} />
</g>;

// Pergamentliste vor rotem Vorhang
export type Entry = { t: string; x?: boolean; write?: number };
export const Scroll: React.FC<{ entries: Entry[]; unroll?: number; holder?: "claw" | "bone"; strike?: number }> = ({ entries, unroll = 1, holder = "claw", strike = 1 }) => {
  const f = useCurrentFrame(); const H = 1300 * unroll;
  return <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#1a0508" />
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={i < 5 ? -40 + i * 45 : 900 + (i - 5) * 45} y={-100} width={40} height={2200} fill={i % 2 ? "#5a0d14" : "#43080e"} />)}
    <ellipse cx={540} cy={900} rx={700} ry={900} fill="rgba(160,20,30,0.18)" />
    <g transform="translate(540,330)">
      <rect x={-300} y={0} width={600} height={H} fill="#e2d2a6" stroke="#8a7a52" strokeWidth={6} />
      {Array.from({ length: 12 }).map((_, i) => rnd(i) * 1300 < H && <circle key={i} cx={-260 + rnd(i + 1) * 520} cy={rnd(i) * 1300} r={10 + rnd(i + 2) * 22} fill="rgba(140,110,60,0.18)" />)}
      <rect x={-330} y={-26} width={660} height={44} rx={22} fill="#c9b07a" stroke="#6a5a32" strokeWidth={6} /><rect x={-330} y={H - 18} width={660} height={44} rx={22} fill="#c9b07a" stroke="#6a5a32" strokeWidth={6} />
      {unroll > 0.25 && <><text x={0} y={120} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={700} fontSize={110} fill="#a5141c" letterSpacing={6}>UNARTIG</text><rect x={-230} y={150} width={460} height={6} fill="#a5141c" /></>}
      {entries.map((e, i) => { const y = 290 + i * 150; if (y > H - 40) return null; const w = e.write ?? 1;
        return <g key={i}><defs><clipPath id={`wr${i}`}><rect x={-300} y={y - 120} width={600 * w} height={160} /></clipPath></defs>
          <text x={0} y={y} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={700} fontStyle="italic" fontSize={i === 0 ? 120 : 92} fill="#b3121b" clipPath={`url(#wr${i})`} transform={`skewX(-8)`}>{e.t}</text>
          {e.x && <g>{[0, 1].map((k) => <path key={k} d={`M-260 ${y - 40 + k * 14} L${-260 + 520 * Math.min(1, strike)} ${y - 30 + k * 14}`} stroke="#c4161c" strokeWidth={14} strokeLinecap="round" />)}
            <path d={`M-250 ${y - 20} Q-120 ${y - 70} 0 ${y - 25} T${-250 + 500 * Math.min(1, strike)} ${y - 35}`} stroke="#c4161c" strokeWidth={8} fill="none" /></g>}</g>; })}
    </g>
    {holder === "claw" ? <g transform={`translate(860,330) rotate(${Math.sin(f / 10) * 2})`}>{[0, 1, 2, 3].map((k) => <path key={k} d={`M${-20 + k * 26} 40 q-30 -60 -40 -130`} stroke="#1f1c1f" strokeWidth={30} fill="none" strokeLinecap="round" />)}
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M${-20 + k * 26} 40 q-6 30 -30 50`} stroke="#d9cfb8" strokeWidth={10} fill="none" strokeLinecap="round" />)}<ellipse cx={30} cy={-120} rx={90} ry={70} fill="#1f1c1f" /></g> :
      <g transform="translate(980,900) rotate(-30)"><line x1={0} y1={0} x2={300} y2={200} stroke="#ece6d6" strokeWidth={22} strokeLinecap="round" />{[0, 1, 2, 3].map((k) => <path key={k} d={`M0 0 l${-60} ${-20 + k * 22} l-40 ${-8 + k * 6}`} stroke="#ece6d6" strokeWidth={10} fill="none" strokeLinecap="round" />)}</g>}
  </g>;
};

// Handy-Sperrbildschirm (POV)
export const PhonePOV: React.FC = () => { const f = useCurrentFrame();
  return <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#141a2c" />
    {Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 30) * 1100} r={60 + rnd(i + 5) * 90} fill={["#3bd16a", "#ffd23b", "#ff4b4b", "#ffffff", "#3b8bff"][i % 5]} opacity={0.12 + 0.08 * Math.sin(f / 10 + i)} />)}
    <rect x={-400} y={1450} width={1880} height={900} fill="#b9c2dc" /><polygon points="420,1560 700,1540 780,1920 360,1920" fill="#b3262b" />
    <g transform={`translate(540,${900 + Math.sin(f / 14) * 6}) rotate(${Math.sin(f / 20) * 1.5})`}>
      <rect x={-260} y={-520} width={520} height={1000} rx={60} fill="#0b0f1a" stroke="#000" strokeWidth={12} />
      <rect x={-232} y={-490} width={464} height={940} rx={44} fill="#16203a" />
      <polygon points="0,-40 -170,330 170,330" fill="#1f6a3a" /><polygon points="0,-140 -120,120 120,120" fill="#24784a" />
      {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={-130 + rnd(i) * 260} cy={-60 + rnd(i + 9) * 380} r={9} fill={["#ff4b4b", "#ffd23b", "#3b8bff", "#fff"][i % 4]} />)}
      <text x={0} y={-290} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={700} fontSize={170} fill="#fff">1:25</text>
      <text x={0} y={-220} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#dfe6ff">FREITAG, 25. DEZEMBER</text>
      <rect x={-200} y={-180} width={400} height={74} rx={18} fill="rgba(255,255,255,0.88)" />
      <text x={-180} y={-150} fontFamily="Montserrat" fontWeight={800} fontSize={20} fill="#2a6ad9">KARTEN</text>
      <text x={-180} y={-122} fontFamily="Montserrat" fontWeight={800} fontSize={20} fill="#111">Größte Lichtershow in Ohio · 2 Min.</text>
    </g>
    <g transform={`translate(800,${1050 + Math.sin(f / 14) * 6})`}><rect x={-110} y={-200} width={220} height={320} rx={90} fill="#2f8a3e" stroke="#0d0d12" strokeWidth={8} />{[0, 1, 2].map((k) => <rect key={k} x={-150} y={-160 + k * 80} width={120} height={66} rx={33} fill="#2f8a3e" stroke="#0d0d12" strokeWidth={6} />)}</g>
    <g transform={`translate(270,${1080 + Math.sin(f / 14) * 6})`}><rect x={-90} y={-160} width={180} height={280} rx={80} fill="#2f8a3e" stroke="#0d0d12" strokeWidth={8} /></g>
    <Snow n={40} speed={2} />
  </g>; };

// Overlays
export const Title: React.FC<{ text: string; blue?: boolean; y?: number; size?: number }> = ({ text, blue, y = 170, size = 120 }) => {
  const f = useCurrentFrame(); const s = interpolate(f, [0, 6], [1.3, 1], { extrapolateRight: "clamp" }); const o = interpolate(f, [0, 4], [0, 1], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ pointerEvents: "none" }}><div style={{ position: "absolute", top: y, width: "100%", textAlign: "center", fontFamily: TITLE_FONT, fontWeight: 700, fontSize: size, letterSpacing: 2, opacity: o, transform: `scale(${s})`,
    color: blue ? "#56b8ff" : "#e8232b", textShadow: blue ? "0 0 26px rgba(80,170,255,0.9), 0 6px 0 #061a3a" : "0 0 20px rgba(255,30,40,0.5), 0 6px 0 #2a0005" }}>{text}</div></AbsoluteFill>;
};
export const Rings: React.FC<{ x: number; y: number; color: string; r?: number; n?: number; speed?: number; sy?: number }> = ({ x, y, color, r = 300, n = 3, speed = 40, sy = 1 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const t = ((f + i * speed / n) % speed) / speed; return <ellipse key={i} cx={x} cy={y} rx={r * (0.3 + t)} ry={r * (0.3 + t) * sy} fill="none" stroke={color} strokeWidth={12 * (1 - t)} opacity={1 - t} />; })}</g>;
};
export const Notes: React.FC<{ x: number; y: number; color?: string; n?: number; s?: number }> = ({ x, y, color = "#bfe4ff", n = 3, s = 1 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const t = ((f + i * 14) % 42) / 42; const px = x + i * 50 * s + Math.sin(f / 8 + i) * 16, py = y - t * 240 * s;
    return <g key={i} transform={`translate(${px},${py}) scale(${s})`} opacity={1 - t}><ellipse cx={0} cy={0} rx={22} ry={16} fill={color} transform="rotate(-20)" /><rect x={16} y={-90} width={8} height={90} fill={color} />{i % 2 ? <path d="M24 -90 Q60 -70 50 -40" stroke={color} strokeWidth={8} fill="none" /> : null}</g>; })}</g>;
};
export const Counter: React.FC<{ n: number; changedAt?: number }> = ({ n, changedAt = -99 }) => {
  const f = useCurrentFrame(); const pop = interpolate(f - changedAt, [0, 5, 12], [1.6, 1.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blue = n === 0;
  return <AbsoluteFill style={{ pointerEvents: "none" }}><div style={{ position: "absolute", left: 36, top: 40, display: "flex", alignItems: "center", gap: 14, background: blue ? "#0e3f8a" : "#7d0a12", border: `5px solid ${blue ? "#56b8ff" : "#ff3b3b"}`, borderRadius: 14, padding: "8px 18px", fontFamily: TITLE_FONT, color: "#fff" }}>
    <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: 1 }}>ALBTRÄUME ÜBRIG</span>
    <span style={{ fontSize: 54, fontWeight: 700, color: blue ? "#9fd8ff" : "#ff5a5a", transform: `scale(${pop})`, display: "inline-block" }}>{n}</span></div></AbsoluteFill>;
};
export const BigNumbers: React.FC<{ seq: number[]; len: number }> = ({ seq, len }) => {
  const f = useCurrentFrame(); const i = Math.min(seq.length - 1, Math.floor(f / (len / seq.length))); const v = seq[i]; const t = (f % (len / seq.length)) / (len / seq.length);
  return <AbsoluteFill style={{ pointerEvents: "none" }}><div style={{ position: "absolute", top: 250, left: i === seq.length - 1 ? 380 : 160 + i * 60, fontFamily: TITLE_FONT, fontWeight: 700, fontSize: i === seq.length - 1 ? 220 : 180, color: "#56b8ff", textShadow: "0 0 24px rgba(80,170,255,0.8), 0 6px 0 #061a3a" }}>{v}
    {i < seq.length - 1 && [0, 1, 2].map((k) => <span key={k} style={{ position: "absolute", left: 160 + k * 60, top: -40 - k * 30 - t * 60, fontSize: 70 - k * 15, opacity: 0.8 - k * 0.2 }}>{Math.max(1, v - 3 - k * 3)}</span>)}</div></AbsoluteFill>;
};
export const WhiteFlash: React.FC<{ at: number; len?: number; color?: string }> = ({ at, len = 8, color = "#fff" }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [at - 1, at, at + len], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: "none" }} /> : null;
};
export const RedVignette: React.FC<{ v?: number }> = ({ v = 0.55 }) => <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(70,0,10,${v}) 100%)` }} />;
