// Erklärvideo „Wie verdient eine Putzfirma ihr Geld?“ (~56 s). Stil „Hell & Klar“: flache Farbflächen,
// zitternde Tuschelinie, NFace-Figuren, animierte Zahlen. Daten: videos/01-putzfirma/build.py → src/data/putz.json
import React from "react";
import { AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, interpolate, spring, Easing } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import data from "../data/putz.json";
import { SketchDefs, PanelCam, INK, ink, PalCtx, GradeDefs, NFace, Pal, Expr } from "../comic/kit";

export const PUTZ_TOTAL = data.total;
const FONT = "Montserrat, Arial, sans-serif";
const C = { mint: "#2ec4b6", mintD: "#159a8e", navy: "#1d2b4f", navyL: "#2f4373", yellow: "#ffd23f", coral: "#ff5a5f", cream: "#fff4df", sky: "#8fd3ff", green: "#3ecf7a", white: "#ffffff", orange: "#ff9f1c", purple: "#8e7dff" };
const PAL: Pal = { shadow: "#1d2b4f", deep: "#2f4373", mid: "#8fa6d8", light: "#fff4df", rim: "#ffd23f", accent: "#ff5a5f", eye: "#2ec4b6" };
const beats = data.beats as Record<string, number[]>;
type SP = { d: number; from: number };
const R: React.FC<{ children: React.ReactNode }> = ({ children }) => <g filter="url(#rough)">{children}</g>;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pop = (f: number, at: number, k = 1) => spring({ frame: f - at, fps: 30, config: { damping: 10 * k, stiffness: 170 } });
const bt = (from: number, lid: string, i: number) => (beats[lid]?.[i] ?? from) - from;
const fmt = (n: number) => Math.round(n).toLocaleString("de-DE");

// ---------- Bausteine ----------
const Bg: React.FC<{ c: string; c2?: string; stripes?: boolean }> = ({ c, c2 = "#ffffff", stripes = true }) => { const f = useCurrentFrame();
  return <g><rect x={-300} y={-300} width={1680} height={2520} fill={c} />
    <circle cx={540} cy={860} r={760} fill={c2} opacity={0.16} />
    {stripes && <g opacity={0.07}>{Array.from({ length: 30 }).map((_, i) => <rect key={i} x={-600 + i * 110 + (f * 1.2) % 110} y={-300} width={40} height={2600} fill="#fff" transform="rotate(25,540,960)" />)}</g>}
  </g>; };
const Sparkle: React.FC<{ x: number; y: number; s?: number; c?: string; ph?: number }> = ({ x, y, s = 1, c = "#fff", ph = 0 }) => { const f = useCurrentFrame(); const k = 0.6 + 0.4 * Math.sin(f / 6 + ph);
  return <path transform={`translate(${x},${y}) scale(${s * k}) rotate(${f * 2 + ph * 40})`} d="M 0,-40 Q 6,-6 40,0 Q 6,6 0,40 Q -6,6 -40,0 Q -6,-6 0,-40 Z" fill={c} {...ink(4)} />; };
const Sparkles: React.FC<{ n?: number; c?: string }> = ({ n = 7, c = C.white }) => <g>{Array.from({ length: n }).map((_, i) => <Sparkle key={i} x={120 + rnd(i) * 840} y={250 + rnd(i + 9) * 1100} s={0.35 + rnd(i + 3) * 0.5} c={c} ph={i} />)}</g>;
const Coin: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 60, rot = 0 }) => <g transform={`translate(${x},${y}) rotate(${rot})`}>
  <ellipse cx={0} cy={r * 0.16} rx={r} ry={r} fill="#d99a00" {...ink(6)} /><circle r={r} fill={C.yellow} {...ink(6)} /><circle r={r * 0.72} fill="none" stroke="#e0a800" strokeWidth={5} />
  <text y={r * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 1.05} fill="#b37a00">€</text></g>;
const Bill: React.FC<{ x: number; y: number; s?: number; rot?: number; v?: string }> = ({ x, y, s = 1, rot = 0, v = "50" }) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <rect x={-120} y={-62} width={240} height={124} rx={10} fill="#9be3b0" {...ink(6)} /><circle r={38} fill="#c9f2d4" {...ink(4)} />
  <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#1f7a45">{v}</text></g>;
const Big: React.FC<{ x?: number; y: number; size?: number; c?: string; children: React.ReactNode; sc?: number; stroke?: number }> = ({ x = 540, y, size = 200, c = C.yellow, children, sc = 1, stroke = 16 }) =>
  <g transform={`translate(${x},${y}) scale(${sc})`}><text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={c} stroke={INK} strokeWidth={stroke} paintOrder="stroke" strokeLinejoin="round">{children}</text></g>;
const Label: React.FC<{ x: number; y: number; t: string; c?: string; size?: number; sc?: number; rot?: number; tc?: string }> = ({ x, y, t, c = C.white, size = 54, sc = 1, rot = 0, tc = INK }) => { const w = t.length * size * 0.66 + 60;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${sc})`}><rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.6} rx={size * 0.4} fill={c} {...ink(6)} />
    <text y={size * 0.33} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={tc}>{t}</text></g>; };

// Figuren: NFace + Oberkörper in Farbe
const Body: React.FC<{ x: number; y: number; s?: number; c: string; collar?: string; badge?: boolean; tie?: boolean }> = ({ x, y, s = 1, c, collar = "#fff", badge, tie }) =>
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -250,40 C -230,-40 -140,-70 -70,-80 L 70,-80 C 140,-70 230,-40 250,40 L 280,560 L -280,560 Z" fill={c} {...ink(9)} />
    <path d="M -70,-80 L 0,30 L 70,-80" fill={collar} {...ink(7)} />
    {tie && <path d="M 0,20 L -24,60 L 0,220 L 24,60 Z" fill={C.coral} {...ink(6)} />}
    {badge && <g transform="translate(130,90)"><circle r={44} fill="#fff" {...ink(5)} /><path d="M 0,-26 Q 4,-4 26,0 Q 4,4 0,26 Q -4,4 -26,0 Q -4,-4 0,-26 Z" fill={C.mint} {...ink(3)} /></g>}
    <path d="M -180,120 L -170,560" fill="none" {...ink(6)} opacity={0.5} /><path d="M 180,120 L 170,560" fill="none" {...ink(6)} opacity={0.5} />
  </g>;
type Who = "cleaner" | "boss" | "client";
const Person: React.FC<{ who: Who; x: number; y: number; s?: number; expr?: Expr; talk?: number; look?: [number, number]; uid: string; tilt?: number; sweat?: number }> = ({ who, x, y, s = 1, expr = "smile", talk = 0, look = [0, 0], uid, tilt = 0, sweat = 0 }) => { const f = useCurrentFrame();
  const blink = (f + uid.length * 13) % 84 > 80;
  const cfg = who === "cleaner" ? { c: C.mint, hair: "bun" as const, female: true, skin: "#e9b48f", hairC: "#7a3b1d", badge: true, tie: false, collar: "#fff" }
    : who === "boss" ? { c: C.navyL, hair: "short" as const, female: false, skin: "#c98f6a", hairC: "#2a1d1a", badge: false, tie: true, collar: "#fff" }
    : { c: C.purple, hair: "short" as const, female: false, skin: "#f0c7a5", hairC: "#a8a8a8", badge: false, tie: false, collar: "#ffe9c7" };
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <Body x={0} y={330} c={cfg.c} badge={cfg.badge} tie={cfg.tie} collar={cfg.collar} />
    <NFace uid={uid} x={0} y={0} expr={expr} talk={talk} look={look} blink={blink} hair={cfg.hair} female={cfg.female} skin={cfg.skin} hairC={cfg.hairC} light={-1} tilt={tilt} sweat={sweat} age={who === "client" ? 1 : 0} />
  </g>; };
const talkAt = (f: number, on = true) => (on ? Math.abs(Math.sin(f / 2.3)) : 0);

const Mop: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => <g transform={`translate(${x},${y}) rotate(${rot})`}>
  <rect x={-9} y={-520} width={18} height={540} fill="#c98b4a" {...ink(5)} />
  <path d="M -90,10 L 90,10 L 110,70 L -110,70 Z" fill="#eaf6ff" {...ink(6)} />
  {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${-100 + i * 25},70 q 6,40 -4,70`} fill="none" stroke="#cfe6f5" strokeWidth={14} strokeLinecap="round" />)}</g>;
const Building: React.FC<{ x: number; y: number; w?: number; h?: number; c?: string; lit?: number; sign?: string }> = ({ x, y, w = 420, h = 700, c = "#e8eefc", lit = 1, sign }) => <g transform={`translate(${x},${y})`}>
  <rect x={-w / 2} y={-h} width={w} height={h} fill={c} {...ink(8)} />
  {Array.from({ length: Math.floor((h - 120) / 110) * 3 }).map((_, i) => { const cx = -w / 2 + 45 + (i % 3) * ((w - 90) / 3), cy = -h + 60 + Math.floor(i / 3) * 110; const on = rnd(i + 2) < lit;
    return <rect key={i} x={cx} y={cy} width={(w - 90) / 3 - 30} height={70} fill={on ? C.yellow : C.sky} {...ink(5)} />; })}
  <rect x={-60} y={-130} width={120} height={130} fill={C.navyL} {...ink(6)} />
  {sign && <Label x={0} y={-h - 40} t={sign} c={C.white} size={48} />}
</g>;

// ---------- Szenen ----------
const Hook: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const p = pop(f, 6);
  return <PanelCam d={d} z={[1.12, 1.0]}><Bg c={C.mint} /><Sparkles n={8} />
    <R><Mop x={790} y={1520} rot={-14 + Math.sin(f / 5) * 8} />
      <Person who="cleaner" uid="h1" x={480} y={900} s={0.95} expr="smile" talk={talkAt(f, f < 45)} look={[1, -0.5]} />
      <g transform={`translate(760,${470 + Math.sin(f / 8) * 8}) rotate(${-8 + Math.sin(f / 7) * 4}) scale(${p})`}>
        <path d="M -230,-120 L 170,-120 L 250,0 L 170,120 L -230,120 Z" fill={C.yellow} {...ink(9)} /><circle cx={160} cy={0} r={22} fill={C.mint} {...ink(6)} />
        <text x={-30} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={INK}>30 €</text>
        <text x={-30} y={95} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={INK}>PRO STUNDE</text></g></R>
  </PanelCam>; };

const Shrink: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const n = Math.round(interpolate(f, [8, 45], [14, 3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const val = interpolate(f, [8, 45], [30, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <PanelCam d={d} z={[1, 1.1]}><Bg c={C.navy} c2={C.sky} /><R>
    {Array.from({ length: 14 }).map((_, i) => { const gone = i >= n; const t = gone ? Math.min(1, (f - 8 - (14 - i) * 2.6) / 10) : 0;
      return <g key={i} opacity={1 - Math.max(0, t)}><Coin x={540 + ((i % 2) * 2 - 1) * 8} y={1180 - i * 38 - Math.max(0, t) * 300} r={130} /></g>; })}
    <Big y={600} size={260} c={val < 10 ? C.coral : C.yellow}>{fmt(val)} €</Big>
    <Person who="cleaner" uid="s1" x={250} y={1450} s={0.5} expr={f > 30 ? "shock" : "neutral"} look={[1, -1]} sweat={f > 30 ? 1 : 0} /></R>
  </PanelCam>; };

const Question: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const p = pop(f, 3);
  return <PanelCam d={d} z={[1, 1.1]} oy={30}><Bg c={C.yellow} c2="#fff" />
    <R><Building x={250} y={1500} w={330} h={820} /><Building x={860} y={1500} w={300} h={640} c="#ffe1e2" />
      <rect x={-100} y={1500} width={1300} height={500} fill={C.mintD} {...ink(8)} />
      <g transform={`translate(560,${620 + Math.sin(f / 6) * 12}) rotate(${Math.sin(f / 9) * 10}) scale(${p})`}><Big x={0} y={180} size={520} c={C.coral} stroke={22}>?</Big></g>
      <Person who="boss" uid="q1" x={560} y={1220} s={0.6} expr="suspicious" look={[0.6, -1]} /></R>
  </PanelCam>; };

const OneOff: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const x = interpolate(f, [14, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cards = ["EINMAL-PUTZ", "GRUNDREINIGUNG", "PARTY-AUFRÄUMEN"];
  return <PanelCam d={d} z={[1.05, 1]}><Bg c={C.cream} c2={C.coral} /><R>
    {cards.map((t, i) => { const p = pop(f, i * 4); return <g key={i} transform={`translate(540,${560 + i * 300}) rotate(${(i - 1) * 4}) scale(${p})`}>
      <rect x={-380} y={-110} width={760} height={220} rx={26} fill="#fff" {...ink(8)} /><rect x={-340} y={-70} width={140} height={140} rx={16} fill={C.sky} {...ink(6)} />
      <text x={-160} y={18} fontFamily={FONT} fontWeight={900} fontSize={t.length > 12 ? 48 : 60} fill={INK}>{t}</text><text x={-160} y={72} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#777">nur 1×</text></g>; })}
    <path d={`M 160,420 L ${160 + 760 * x},${420 + 840 * x}`} stroke={C.coral} strokeWidth={46} strokeLinecap="round" />
    <path d={`M 920,420 L ${920 - 760 * x},${420 + 840 * x}`} stroke={C.coral} strokeWidth={46} strokeLinecap="round" /></R>
  </PanelCam>; };

const Contract: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const hit = 8; const down = interpolate(f, [0, hit], [-700, 0], { extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const shake = f >= hit && f < hit + 8 ? 10 : 0;
  return <PanelCam d={d} z={[1, 1.08]} shake={shake}><Bg c={C.mint} /><Sparkles n={5} />
    <R><g transform="rotate(-3,540,960)"><rect x={200} y={420} width={680} height={900} rx={16} fill="#fff" {...ink(9)} />
      <text x={540} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={INK}>VERTRAG</text>
      {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={260} y={600 + i * 56} width={i % 3 === 2 ? 380 : 560} height={18} rx={9} fill="#cfd6e6" />)}
      <path d="M 280,1220 q 40,-50 80,0 t 80,0 t 80,-10" fill="none" {...ink(6)} /></g>
      {f >= hit && <g transform={`translate(620,1080) rotate(-14) scale(${1 + Math.max(0, 1 - (f - hit) / 6) * 0.25})`}>
        <rect x={-230} y={-90} width={460} height={180} rx={20} fill="none" stroke={C.coral} strokeWidth={16} />
        <text y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={C.coral}>FEST</text></g>}
      <g transform={`translate(620,${1000 + down})`}><rect x={-80} y={-330} width={160} height={260} rx={40} fill="#c98b4a" {...ink(8)} /><rect x={-170} y={-90} width={340} height={90} rx={14} fill={C.navyL} {...ink(8)} /></g></R>
  </PanelCam>; };

const Office: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const days = ["MO", "DI", "MI", "DO", "FR"];
  return <PanelCam d={d} z={[1.08, 1]}><Bg c={C.sky} c2="#fff" /><R>
    <Building x={540} y={1180} w={560} h={760} lit={interpolate(f, [0, 40], [0.1, 0.9], { extrapolateRight: "clamp" })} />
    <rect x={-100} y={1180} width={1300} height={800} fill={C.green} {...ink(8)} />
    {days.map((t, i) => { const p = pop(f, 10 + i * 6.6); return <g key={i} transform={`translate(${170 + i * 185},1420)`}>
      <rect x={-78} y={-90} width={156} height={180} rx={18} fill="#fff" {...ink(7)} /><rect x={-78} y={-90} width={156} height={50} rx={14} fill={C.coral} {...ink(7)} />
      <text y={-52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#fff">{t}</text>
      <path transform={`scale(${p})`} d="M -40,20 L -10,55 L 45,-15" fill="none" stroke={C.mintD} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" /></g>; })}
    <Person who="cleaner" uid="o1" x={880} y={1560} s={0.42} expr="smile" look={[-1, 0]} /></R>
  </PanelCam>; };

const Monthly: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const v = interpolate(f, [0, 28], [0, 1500], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <PanelCam d={d} z={[1, 1.12]}><Bg c={C.navy} c2={C.yellow} /><R>
    {Array.from({ length: 10 }).map((_, i) => { const t = ((f * (1.2 + rnd(i)) + i * 37) % 120) / 120; return <Bill key={i} x={80 + rnd(i + 4) * 920} y={-150 + t * 2200} rot={f * (rnd(i) - 0.5) * 6 + i * 30} s={0.8} />; })}
    <Big y={900} size={230}>{fmt(v)} €</Big><Big y={1060} size={100} c="#fff" stroke={12}>PRO MONAT</Big>
    <Label x={540} y={700} t="1 BÜRO · JEDEN WERKTAG" c={C.mint} size={44} /></R>
  </PanelCam>; };

const Yearly: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const v = interpolate(f, [2, 34], [1500, 18000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const p = pop(f, 34);
  return <PanelCam d={d} z={[1.1, 1]}><Bg c={C.green} c2={C.yellow} /><Sparkles n={6} c={C.yellow} /><R>
    {Array.from({ length: 16 }).map((_, i) => { const t = Math.min(1, Math.max(0, (f - i * 2) / 22)); return <Coin key={i} x={130 + rnd(i) * 820} y={-120 + t * (1400 + rnd(i + 2) * 280)} r={56} rot={i * 20} />; })}
    <Big y={760} size={210}>{fmt(v)} €</Big><Big y={900} size={96} c="#fff" stroke={12}>IM JAHR</Big>
    <g transform={`translate(540,1110) scale(${p})`}><Label x={0} y={0} t="VON NUR 1 KUNDEN" c={C.coral} tc="#fff" size={56} /></g></R>
  </PanelCam>; };

const Icon: React.FC<{ k: string }> = ({ k }) => {
  if (k === "window") return <g><rect x={-90} y={-90} width={180} height={180} fill={C.sky} {...ink(7)} /><path d="M 0,-90 L 0,90 M -90,0 L 90,0" {...ink(7)} /><path d="M -60,-60 L -20,-60 L -60,-20 Z" fill="#fff" /></g>;
  if (k === "box") return <g><path d="M -95,-40 L 0,-85 L 95,-40 L 95,80 L 0,120 L -95,80 Z" fill="#d9a066" {...ink(7)} /><path d="M -95,-40 L 0,5 L 95,-40 M 0,5 L 0,120" fill="none" {...ink(6)} /></g>;
  if (k === "cone") return <g><path d="M -30,-100 L 30,-100 L 80,90 L -80,90 Z" fill={C.orange} {...ink(7)} /><path d="M -45,-30 L 45,-30 L 55,15 L -55,15 Z" fill="#fff" {...ink(5)} /><rect x={-110} y={90} width={220} height={30} fill={C.orange} {...ink(7)} /></g>;
  if (k === "snow") return <g stroke={C.navyL} strokeWidth={16} strokeLinecap="round">{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><line x1={0} y1={-100} x2={0} y2={100} /><path d="M -30,-75 L 0,-50 L 30,-75 M -30,75 L 0,50 L 30,75" fill="none" /></g>)}</g>;
  if (k === "spray") return <g><rect x={-55} y={-30} width={110} height={140} rx={20} fill={C.mint} {...ink(7)} /><path d="M -35,-30 L -35,-80 L 60,-80 L 60,-55 L 20,-55 L 20,-30" fill="#fff" {...ink(6)} /><circle cx={90} cy={-70} r={10} fill={C.sky} /></g>;
  if (k === "vac") return <g><rect x={-80} y={-20} width={160} height={110} rx={30} fill={C.coral} {...ink(7)} /><circle cx={-50} cy={95} r={22} fill={INK} /><circle cx={50} cy={95} r={22} fill={INK} /><path d="M 60,-10 Q 120,-80 60,-120" fill="none" {...ink(10)} /></g>;
  if (k === "van") return <g><path d="M -120,40 L -120,-60 L 50,-60 L 110,0 L 120,40 Z" fill="#fff" {...ink(7)} /><rect x={60} y={-45} width={35} height={40} fill={C.sky} {...ink(4)} /><circle cx={-70} cy={45} r={26} fill={INK} /><circle cx={70} cy={45} r={26} fill={INK} /><path d="M -100,-10 L 30,-10" stroke={C.mint} strokeWidth={16} /></g>;
  if (k === "fuel") return <g><path d="M -65,-80 L 40,-80 L 70,-50 L 70,100 L -65,100 Z" fill={C.coral} {...ink(7)} /><rect x={-30} y={-110} width={40} height={30} fill={INK} /><path d="M -35,0 L 35,60 M 35,0 L -35,60" stroke="#fff" strokeWidth={12} /></g>;
  if (k === "shield") return <g><path d="M 0,-110 L 90,-75 L 80,30 Q 60,90 0,115 Q -60,90 -80,30 L -90,-75 Z" fill={C.purple} {...ink(7)} /><path d="M -35,0 L -5,30 L 45,-30" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" /></g>;
  if (k === "money") return <Coin x={0} y={0} r={80} />;
  if (k === "beach") return <g><circle cx={0} cy={-20} r={70} fill={C.yellow} {...ink(7)} /><path d="M -110,90 Q 0,30 110,90 Z" fill="#ffe1a8" {...ink(6)} /></g>;
  if (k === "sick") return <g><rect x={-90} y={-90} width={180} height={180} rx={30} fill="#fff" {...ink(7)} /><path d="M -20,-60 L 20,-60 L 20,-20 L 60,-20 L 60,20 L 20,20 L 20,60 L -20,60 L -20,20 L -60,20 L -60,-20 L -20,-20 Z" fill={C.coral} {...ink(5)} /></g>;
  if (k === "doc") return <g><rect x={-75} y={-100} width={150} height={200} rx={12} fill="#fff" {...ink(7)} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-45} y={-60 + i * 38} width={90} height={14} rx={7} fill="#cfd6e6" />)}<text x={40} y={90} fontFamily={FONT} fontWeight={900} fontSize={60} fill={C.coral}>%</text></g>;
  return null;
};
const Tile: React.FC<{ x: number; y: number; k: string; t: string; p: number; c: string }> = ({ x, y, k, t, p, c }) => <g transform={`translate(${x},${y}) scale(${p})`}>
  <rect x={-200} y={-200} width={400} height={400} rx={46} fill={c} {...ink(9)} /><g transform="translate(0,-30)"><Icon k={k} /></g>
  <text y={150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={t.length > 10 ? 40 : 50} fill={INK}>{t}</text></g>;

const Extras: React.FC<SP> = ({ d, from }) => { const f = useCurrentFrame();
  const items: [string, string, number, string][] = [["window", "FENSTER", 3, "#fff"], ["box", "UMZÜGE", 4, C.yellow], ["cone", "BAUSTELLEN", 5, "#ffe1e2"], ["snow", "WINTERDIENST", 7, "#e3f4ff"]];
  return <PanelCam d={d} z={[1, 1.06]}><Bg c={C.cream} c2={C.mint} /><R>
    <Big y={330} size={130} c={C.mint}>+ EXTRAS</Big>
    {items.map(([k, t, wi, c], i) => <Tile key={k} x={300 + (i % 2) * 480} y={720 + Math.floor(i / 2) * 470} k={k} t={t} c={c} p={pop(f, bt(from, "L08", wi) - 3)} />)}</R>
  </PanelCam>; };

const Haken: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const drop = interpolate(f, [0, 10], [-900, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  return <PanelCam d={d} z={[1.15, 1.0]} shake={f < 12 ? 9 : 2}><Bg c={C.coral} c2="#000" stripes={false} />
    <g opacity={0.25}>{Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M 540,900 L ${540 + Math.cos(i / 16 * 6.283) * 1600},${900 + Math.sin(i / 16 * 6.283) * 1600} L ${540 + Math.cos((i + 0.5) / 16 * 6.283) * 1600},${900 + Math.sin((i + 0.5) / 16 * 6.283) * 1600} Z`} fill="#fff" />)}</g>
    <R><g transform={`translate(560,${drop}) rotate(${Math.sin(f / 5) * 6},0,0)`}>
      <line x1={0} y1={-200} x2={0} y2={560} stroke={INK} strokeWidth={10} />
      <path d="M 0,560 L 0,860 Q 0,1010 -130,1010 Q -250,1010 -250,890 L -250,820 L -300,880" fill="none" stroke="#dfe6ee" strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 0,560 L 0,860 Q 0,1010 -130,1010 Q -250,1010 -250,890 L -250,820 L -300,880" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} /></g>
      <g transform={`translate(540,420) scale(${pop(f, 6)})`}><path d="M 0,-170 L 190,150 L -190,150 Z" fill={C.yellow} {...ink(12)} /><Big x={0} y={120} size={220} c={INK} stroke={0}>!</Big></g></R>
  </PanelCam>; };

// Gestapelter 100-€-Balken: Personal, Kosten, Gewinn
const Stack: React.FC<{ staff: number; cost: number; showProfit?: boolean; hl?: "staff" | "cost" | "profit"; x?: number }> = ({ staff, cost, showProfit, hl, x = 540 }) => {
  const H = 1000, top = 420, w = 360; const sH = H * staff, cH = H * cost, pH = H - sH - cH;
  return <g transform={`translate(${x - w / 2},0)`}>
    <rect x={0} y={top} width={w} height={H} rx={20} fill="#fff" {...ink(9)} />
    <rect x={0} y={top + H - sH} width={w} height={sH} fill={C.mint} opacity={hl && hl !== "staff" ? 0.45 : 1} {...ink(6)} />
    <rect x={0} y={top + H - sH - cH} width={w} height={cH} fill={C.orange} opacity={hl && hl !== "cost" ? 0.45 : 1} {...ink(6)} />
    {showProfit && <rect x={0} y={top} width={w} height={pH} fill={C.yellow} {...ink(6)} />}
    <rect x={0} y={top} width={w} height={H} rx={20} fill="none" {...ink(10)} />
    <text x={w / 2} y={top - 40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={INK} stroke="#fff" strokeWidth={10} paintOrder="stroke">100 € UMSATZ</text>
  </g>; };
const Note: React.FC = () => <text x={540} y={1830} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={INK} opacity={0.6}>Grobe Richtwerte · je nach Region und Firma</text>;

const Bar: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const s = interpolate(f, [8, 50], [0, 0.65], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return <PanelCam d={d} z={[1.06, 1]}><Bg c={C.cream} c2={C.mint} /><R>
    <Stack staff={s} cost={0} x={380} />
    <g transform={`translate(800,${1420 - 1000 * s / 2}) scale(${pop(f, 40)})`}><Label x={0} y={-50} t="60–70 €" c={C.mint} size={70} /><Label x={0} y={70} t="PERSONAL" c="#fff" size={44} /></g></R><Note />
  </PanelCam>; };

const Staff: React.FC<SP> = ({ d, from }) => { const f = useCurrentFrame();
  const chips: [string, string, number, number, number][] = [["money", "LOHN", 1, 250, 560], ["beach", "URLAUB", 2, 830, 560], ["sick", "KRANKHEIT", 3, 250, 1330], ["doc", "SOZIALABGABEN", 5, 830, 1330]];
  return <PanelCam d={d} z={[1, 1.1]}><Bg c={C.mint} /><R>
    <Person who="cleaner" uid="st1" x={540} y={830} s={0.62} expr="neutral" talk={0} look={[0, 0]} />
    {chips.map(([k, t, wi, x, y], i) => { const p = pop(f, bt(from, "L11", wi) - 3); return <g key={k} transform={`translate(${x},${y}) scale(${p * 0.85})`}>
      <circle r={150} fill="#fff" {...ink(9)} /><g transform="translate(0,-15) scale(0.9)"><Icon k={k} /></g>
      <Label x={0} y={185} t={t} c={C.yellow} size={t.length > 10 ? 38 : 48} /></g>; })}
    <Label x={540} y={1650} t="ZAHLT DIE FIRMA" c={C.coral} tc="#fff" size={60} sc={pop(f, bt(from, "L11", 6))} /></R>
  </PanelCam>; };

const Costs: React.FC<SP> = ({ d, from }) => { const f = useCurrentFrame(); const items: [string, number][] = [["spray", 2], ["vac", 3], ["van", 4], ["fuel", 5], ["shield", 7]];
  const c = interpolate(f, [bt(from, "L12", 2), bt(from, "L12", 7) + 10], [0, 0.22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <PanelCam d={d} z={[1, 1.05]}><Bg c={C.navy} c2={C.orange} /><R>
    <Stack staff={0.65} cost={c} x={330} hl="cost" />
    {items.map(([k, wi], i) => { const p = pop(f, bt(from, "L12", wi) - 3); return <g key={k} transform={`translate(${800},${520 + i * 245}) scale(${p * 0.78})`}><circle r={140} fill="#fff" {...ink(9)} /><Icon k={k} /></g>; })}</R>
    <text x={540} y={1830} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#fff" opacity={0.7}>Grobe Richtwerte · je nach Region und Firma</text>
  </PanelCam>; };

const Profit: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const glow = 0.5 + 0.5 * Math.sin(f / 4);
  return <PanelCam d={d} z={[1, 1.12]} cy={500}><Bg c={C.cream} c2={C.yellow} /><R>
    <Stack staff={0.65} cost={0.25} showProfit x={380} />
    <rect x={190} y={410} width={380} height={120} rx={20} fill="none" stroke={C.coral} strokeWidth={10 + glow * 10} opacity={0.8} />
    <g transform={`translate(810,470) scale(${pop(f, 10)})`}><Label x={0} y={-50} t="5–15 €" c={C.yellow} size={74} /><Label x={0} y={75} t="BLEIBEN" c="#fff" size={44} /></g>
    <path d="M 620,470 L 660,470" {...ink(10)} /></R><Note />
  </PanelCam>; };

const PerHour: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const x = interpolate(f, [12, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <PanelCam d={d} z={[1.08, 1]}><Bg c={C.yellow} /><R>
    <Big y={560} size={230} c="#fff">30 €</Big>
    <path d={`M 250,${520} L ${250 + 580 * x},${470}`} stroke={C.coral} strokeWidth={36} strokeLinecap="round" />
    <path d="M 540,640 L 540,760 M 490,710 L 540,760 L 590,710" fill="none" {...ink(14)} opacity={x} />
    <g transform={`translate(0,0) scale(1)`} opacity={x}><Big y={990} size={240} c={C.mint}>2–4 €</Big><Big y={1090} size={70} c="#fff" stroke={10}>GEWINN PRO STUNDE</Big></g>
    <Person who="boss" uid="ph1" x={540} y={1400} s={0.48} expr={x > 0.5 ? "fear" : "neutral"} sweat={x} look={[0, -1]} /></R>
  </PanelCam>; };

const Smart: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const on = f > 8; const g = on ? 0.6 + 0.4 * Math.sin(f / 3) : 0;
  return <PanelCam d={d} z={[1, 1.1]}><Bg c={on ? C.mint : C.navyL} c2={C.yellow} /><R>
    {on && <circle cx={540} cy={560} r={300 + g * 30} fill={C.yellow} opacity={0.35} />}
    {on && Array.from({ length: 10 }).map((_, i) => { const a = i / 10 * 6.283; return <line key={i} x1={540 + Math.cos(a) * 230} y1={560 + Math.sin(a) * 230} x2={540 + Math.cos(a) * (300 + g * 40)} y2={560 + Math.sin(a) * (300 + g * 40)} stroke={C.yellow} strokeWidth={18} strokeLinecap="round" />; })}
    <path d="M 540,370 C 420,370 370,460 370,540 C 370,620 430,660 450,720 L 630,720 C 650,660 710,620 710,540 C 710,460 660,370 540,370 Z" fill={on ? C.yellow : "#cfd6e6"} {...ink(10)} />
    <rect x={460} y={720} width={160} height={90} rx={14} fill="#aab3c5" {...ink(8)} />
    <Person who="boss" uid="sm1" x={540} y={1240} s={0.62} expr={on ? "smile" : "suspicious"} look={[0, -1]} /></R>
  </PanelCam>; };

const MapS: React.FC<SP> = ({ d, from }) => { const f = useCurrentFrame(); const pins: [number, number][] = [[470, 820], [610, 760], [560, 940], [420, 980], [660, 900], [520, 700]];
  const t = (f % 60) / 60; const vx = 540 + Math.cos(t * 6.283) * 130, vy = 860 + Math.sin(t * 6.283) * 120;
  return <PanelCam d={d} z={[1.15, 1]}><Bg c="#bfeccb" c2="#fff" stripes={false} /><R>
    {Array.from({ length: 8 }).map((_, i) => <line key={"h" + i} x1={-100} y1={300 + i * 200} x2={1180} y2={260 + i * 200 + (i % 2) * 60} stroke="#fff" strokeWidth={34} />)}
    {Array.from({ length: 6 }).map((_, i) => <line key={"v" + i} x1={80 + i * 200} y1={0} x2={140 + i * 190} y2={1920} stroke="#fff" strokeWidth={34} />)}
    <circle cx={540} cy={860} r={330 * pop(f, 4)} fill={C.mint} opacity={0.3} stroke={C.mintD} strokeWidth={10} strokeDasharray="30 20" />
    {pins.map(([x, y], i) => { const p = pop(f, 8 + i * 6); return <g key={i} transform={`translate(${x},${y}) scale(${p * 0.9})`}><path d="M 0,0 C -50,-60 -50,-120 0,-130 C 50,-120 50,-60 0,0 Z" fill={C.coral} {...ink(6)} /><circle cy={-85} r={18} fill="#fff" /></g>; })}
    <g transform={`translate(${vx},${vy}) scale(0.7)`}><Icon k="van" /></g>
    <g transform={`translate(540,1380) scale(${pop(f, bt(from, "L16", 5))})`}><Label x={0} y={0} t="KAUM FAHRZEIT" c={C.yellow} size={66} /></g></R>
  </PanelCam>; };

const Doctor: React.FC<SP> = ({ d }) => { const f = useCurrentFrame();
  return <PanelCam d={d} z={[1, 1.1]}><Bg c="#e3f4ff" c2={C.mint} /><R>
    <Building x={540} y={1400} w={620} h={720} c="#fff" lit={0.5} />
    <g transform="translate(540,600)"><rect x={-230} y={-70} width={460} height={140} rx={20} fill={C.mint} {...ink(8)} /><text y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={72} fill="#fff">PRAXIS</text></g>
    <g transform="translate(540,780)"><path d="M -30,-90 L 30,-90 L 30,-30 L 90,-30 L 90,30 L 30,30 L 30,90 L -30,90 L -30,30 L -90,30 L -90,-30 L -30,-30 Z" fill={C.coral} {...ink(7)} /></g>
    <rect x={-100} y={1400} width={1300} height={600} fill="#b7c3d6" {...ink(8)} />
    {Array.from({ length: 5 }).map((_, i) => { const t = ((f + i * 14) % 70) / 70; return <g key={i} opacity={1 - t}><Coin x={200 + i * 170} y={1300 - t * 700} r={50} /></g>; })}
    <g transform={`translate(540,1560) scale(${pop(f, 18)})`}><Label x={0} y={0} t="ZAHLT BESSER" c={C.yellow} size={66} /></g>
    <Person who="cleaner" uid="dr1" x={180} y={1560} s={0.38} expr="smile" look={[1, -1]} /></R>
  </PanelCam>; };

const Reliable: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const a = f * 12;
  return <PanelCam d={d} z={[1.1, 1]}><Bg c={C.navy} c2={C.mint} /><R>
    <g transform="translate(540,640)"><circle r={260} fill="#fff" {...ink(12)} />{Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-220} x2={0} y2={-190} {...ink(8)} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-150} {...ink(14)} transform={`rotate(${a / 12})`} /><line x1={0} y1={0} x2={0} y2={-200} stroke={C.coral} strokeWidth={9} strokeLinecap="round" transform={`rotate(${a})`} /><circle r={18} fill={INK} /></g>
    {["PÜNKTLICH", "GRÜNDLICH", "JEDES MAL"].map((t, i) => { const p = pop(f, 6 + i * 9); return <g key={t} transform={`translate(540,${1060 + i * 170})`}>
      <rect x={-320} y={-65} width={640} height={130} rx={24} fill="#fff" {...ink(8)} /><text x={-200} y={22} fontFamily={FONT} fontWeight={900} fontSize={60} fill={INK}>{t}</text>
      <g transform={`translate(-260,0) scale(${p})`}><circle r={42} fill={C.green} {...ink(6)} /><path d="M -20,0 L -5,18 L 22,-16" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" /></g></g>; })}</R>
  </PanelCam>; };

const Angry: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const mad = f > 25;
  return <PanelCam d={d} z={[1, 1.16]} shake={mad ? 3 : 0} cy={800}><Bg c={mad ? C.coral : "#cfd6e6"} c2="#fff" /><R>
    <rect x={100} y={260} width={880} height={560} fill="#fff" {...ink(9)} /><rect x={130} y={290} width={820} height={500} fill="#eef2f8" />
    {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={200 + rnd(i) * 680} cy={720 - rnd(i + 5) * 60} r={18 + rnd(i) * 20} fill="#b9a487" opacity={0.6} />)}
    <rect x={700} y={420} width={90} height={110} fill="#ccc" {...ink(5)} /><path d="M 690,420 L 800,420" {...ink(6)} />
    <Label x={540} y={360} t="NIEMAND DA?" c={C.yellow} size={60} rot={-3} />
    <Person who="client" uid="an1" x={540} y={1180} s={0.68} expr={mad ? "serious" : "suspicious"} talk={talkAt(f, mad && f < 60)} look={[0, 0]} />
    {mad && [[-1, 0], [1, 0.4]].map(([sd, o], i) => <g key={i} transform={`translate(${540 + sd * 220},${930 - (f % 20) * 2}) scale(${0.8 + 0.2 * Math.sin(f / 2 + o * 10)})`}>
      <path d="M -30,-10 L -10,-10 L -10,-30 M 10,-30 L 10,-10 L 30,-10 M 30,10 L 10,10 L 10,30 M -10,30 L -10,10 L -30,10" fill="none" stroke={C.coral} strokeWidth={12} strokeLinecap="round" /></g>)}
    <g transform={`translate(540,1720) scale(${pop(f, 30)})`}><Label x={0} y={0} t="KUNDE WEG" c={INK} tc="#fff" size={64} /></g></R>
  </PanelCam>; };

const Cta: React.FC<SP> = ({ d }) => { const f = useCurrentFrame(); const p = pop(f, 3); const wob = Math.sin(f / 5) * 3;
  return <PanelCam d={d} z={[1.05, 1]}><Bg c={C.mint} /><Sparkles n={9} /><R>
    <g transform={`translate(540,560) rotate(${wob}) scale(${p})`}>
      <path d="M -400,-200 L 400,-200 Q 440,-200 440,-160 L 440,140 Q 440,180 400,180 L -150,180 L -260,280 L -240,180 L -400,180 Q -440,180 -440,140 L -440,-160 Q -440,-200 -400,-200 Z" fill="#fff" {...ink(10)} />
      <text y={-50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={INK}>Würdest du eine</text>
      <text y={50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={INK}>Putzfirma gründen?</text></g>
    {[["JA", C.green, 330], ["NEIN", C.coral, 750]].map(([t, c, x], i) => <g key={i} transform={`translate(${x},980) scale(${pop(f, 14 + i * 6)})`}>
      <rect x={-170} y={-90} width={340} height={180} rx={40} fill={c as string} {...ink(10)} /><text y={36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={100} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">{t}</text></g>)}
    <Person who="cleaner" uid="ct1" x={540} y={1380} s={0.5} expr="smile" look={[0, -1]} talk={talkAt(f, f < 70)} />
    <g transform={`translate(540,${1760 + Math.sin(f / 4) * 14})`}><path d="M -60,-60 L 0,20 L 60,-60" fill="none" stroke="#fff" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" /></g></R>
  </PanelCam>; };

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, shrink: Shrink, question: Question, oneoff: OneOff, contract: Contract, office: Office, monthly: Monthly, yearly: Yearly, extras: Extras,
  haken: Haken, bar: Bar, staff: Staff, costs: Costs, profit: Profit, perhour: PerHour, smart: Smart, map: MapS, doctor: Doctor, reliable: Reliable, angry: Angry, cta: Cta };
// Untertitel-Position je Szene (y der Mitte), damit Gesichter und Zahlen frei bleiben
const CAPY: Record<string, number> = { hook: 1700, shrink: 1650, question: 360, oneoff: 1600, contract: 1560, office: 260, monthly: 1400, yearly: 1420, extras: 1750, haken: 1300, bar: 1620, staff: 1830, costs: 1700, profit: 1640,
  perhour: 230, smart: 1720, map: 1600, doctor: 300, reliable: 1680, angry: 640, cta: 1580 };

// ---------- Untertitel: 1–2 Wörter, Montserrat 900, Schlüsselwörter gelb ----------
type Wd = { w: string; s: number; e: number; hot: boolean; line: string };
const chunks = (() => { const ws = data.words as Wd[]; const out: { ws: Wd[]; s: number; e: number }[] = []; let cur: Wd[] = [];
  const flush = () => { if (cur.length) out.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  ws.forEach((w, i) => { const eur = w.w.startsWith("€"); if (cur.length && (cur[0].line !== w.line || !eur && ( cur.length >= 2 || w.hot || cur[cur.length - 1].hot || cur.map((c) => c.w).join(" ").length + w.w.length > 14))) flush(); cur.push(w); if (/[.?!:]$/.test(w.w)) flush(); if (i === ws.length - 1) flush(); });
  return out; })();
const Captions: React.FC = () => { const f = useCurrentFrame(); const t = f / 30;
  const c = chunks.find((c, i) => t >= c.s - 0.04 && t < (chunks[i + 1] ? Math.min(chunks[i + 1].s - 0.04, c.e + 0.6) : c.e + 0.6)); if (!c) return null;
  const panel = data.panels.find((p) => f >= p.from && f < p.from + p.dur); const y = CAPY[panel?.key ?? ""] ?? 1600;
  const k = spring({ frame: f - Math.round(c.s * 30), fps: 30, config: { damping: 12, stiffness: 260 } });
  return <div style={{ position: "absolute", left: 0, right: 0, top: y - 80, display: "flex", justifyContent: "center", flexWrap: "wrap", transform: `scale(${0.7 + 0.3 * k})`, padding: "0 50px" }}>
    {c.ws.map((w, i) => <span key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 112, lineHeight: 1.05, color: w.hot ? C.yellow : "#fff", WebkitTextStroke: `18px ${INK}`, paintOrder: "stroke fill", textShadow: `0 9px 0 ${INK}`, margin: "0 16px", textTransform: "uppercase", letterSpacing: -1 }}>
      {w.w.replace(/[.,:?!]$/, "")}</span>)}
  </div>; };

const Progress: React.FC = () => { const f = useCurrentFrame(); return <div style={{ position: "absolute", left: 0, bottom: 0, height: 12, width: `${(f / data.total) * 100}%`, background: C.yellow, borderTop: `3px solid ${INK}` }} />; };

export const PutzVideo: React.FC = () => <AbsoluteFill style={{ background: C.mint }}>
  <PalCtx.Provider value={PAL}>
    {data.panels.map((p) => { const S = SCENES[p.key]; return <Sequence key={p.key} from={p.from} durationInFrames={p.dur}>
      <AbsoluteFill><svg viewBox="0 0 1080 1920" width={1080} height={1920}><SketchDefs amount={2.4} /><GradeDefs pal={PAL} id="grade" />
        <S d={p.dur} from={p.from} /></svg>
        <Flash /></AbsoluteFill></Sequence>; })}
  </PalCtx.Provider>
  <Captions /><Progress />
  <Audio src={staticFile("putz_mix.wav")} />
</AbsoluteFill>;
// kurzer weißer Blitz bei jedem Schnitt
const Flash: React.FC = () => { const f = useCurrentFrame(); const o = interpolate(f, [0, 4], [0.35, 0], { extrapolateRight: "clamp" }); return <AbsoluteFill style={{ background: "#fff", opacity: o }} />; };
