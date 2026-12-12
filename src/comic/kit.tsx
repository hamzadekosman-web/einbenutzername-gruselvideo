// Comic-Baukasten: Graustufen-Comic mit „lebendiger“ Tuschelinie (line boil), ausdrucksstarke Gesichter.
import React from "react";
import { useCurrentFrame } from "remotion";

export const INK = "#151515";
export const G = { paper: "#ecebe6", l1: "#d6d4cd", l2: "#b4b2ab", m: "#8a8883", d1: "#5c5a56", d2: "#3a3937", d3: "#242423" };
export const SKIN = "#d8d4cc", SKIN_SH = "#b9b5ad";
export const ACCENT = "#d42a35";
export const ink = (w = 6) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });

// Filter für handgezeichnete, leicht zitternde Linien. Seed wechselt alle 3 Frames.
export const SketchDefs: React.FC<{ id?: string; amount?: number }> = ({ id = "rough", amount = 3.2 }) => {
  const f = useCurrentFrame(); const seed = Math.floor(f / 3) % 7;
  return <defs>
    <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={seed} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={amount} xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="14" stroke={INK} strokeWidth="2.2" opacity="0.55" />
    </pattern>
    <pattern id="hatchX" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
      <line x1="0" y1="0" x2="0" y2="12" stroke={INK} strokeWidth="2" opacity="0.5" />
      <line x1="0" y1="0" x2="12" y2="0" stroke={INK} strokeWidth="1.6" opacity="0.35" />
    </pattern>
    <radialGradient id="vig" cx="50%" cy="45%" r="75%"><stop offset="55%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity="0.55" /></radialGradient>
    <radialGradient id="lamp" cx="50%" cy="0%" r="100%"><stop offset="0%" stopColor="#fffdf2" stopOpacity="0.95" /><stop offset="100%" stopColor="#fffdf2" stopOpacity="0" /></radialGradient>
  </defs>;
};

export type Expr = "neutral" | "serious" | "fear" | "shock" | "smile" | "suspicious";
export type Hair = "short" | "bob" | "bun" | "cap" | "hairnet";

// Kopf: Ursprung = Kopfmitte, ca. 300 breit, 380 hoch (bei s=1).
export const Face: React.FC<{
  x?: number; y?: number; s?: number; expr?: Expr; look?: [number, number]; blink?: boolean; talk?: number;
  sweat?: number; hair?: Hair; female?: boolean; age?: number; shade?: boolean; tilt?: number;
}> = ({ x = 0, y = 0, s = 1, expr = "neutral", look = [0, 0], blink = false, talk = 0, sweat = 0, hair = "short", female = false, age = 0, shade = true, tilt = 0 }) => {
  const f = useCurrentFrame();
  const fear = expr === "fear" || expr === "shock";
  const eyeRy = blink ? 2 : expr === "shock" ? 40 : expr === "fear" ? 32 : expr === "suspicious" ? 11 : expr === "smile" ? 14 : 22;
  const eyeRx = expr === "shock" ? 40 : fear ? 36 : 32;
  const pupR = expr === "shock" ? 7 : expr === "fear" ? 9 : 13;
  const trem = fear ? Math.sin(f * 2.1) * 2.5 : 0;
  const px = look[0] * 12 + trem, py = look[1] * 8;
  // Augenbrauen: [innen-dy, außen-dy]
  const brow: Record<Expr, [number, number]> = { neutral: [0, 0], serious: [16, -6], fear: [-22, 8], shock: [-34, -10], smile: [-6, -4], suspicious: [14, -2] };
  const [bi, bo] = brow[expr];
  const jaw = female ? "C 140,70 80,165 0,178 C -80,165 -140,70" : "C 150,70 95,175 0,186 C -95,175 -150,70";
  return <g transform={`translate(${x},${y}) rotate(${tilt}) scale(${s})`}>
    {/* Hinterkopf-Haare (Bob) */}
    {hair === "bob" && <path d="M -175,-40 C -200,-230 200,-230 175,-40 L 185,150 C 120,175 110,120 120,60 L -120,60 C -110,120 -120,175 -185,150 Z" fill={G.d2} {...ink(6)} />}
    {hair === "bun" && <circle cx={0} cy={-205} r={60} fill={G.d2} {...ink(6)} />}
    {/* Ohren */}
    <ellipse cx={-152} cy={-5} rx={22} ry={38} fill={SKIN} {...ink(5)} />
    <ellipse cx={152} cy={-5} rx={22} ry={38} fill={SKIN} {...ink(5)} />
    {/* Kopf */}
    <path d={`M -150,-60 C -158,-215 158,-215 150,-60 ${jaw} -150,-60 Z`} fill={SKIN} {...ink(6.5)} />
    {shade && <path d={`M 60,-170 C 150,-150 158,-60 150,-60 C 150,70 95,175 0,186 C 70,150 110,60 100,-40 C 95,-110 80,-150 60,-170 Z`} fill="url(#hatch)" />}
    {/* Falten / Alter */}
    {age > 0 && <g fill="none" {...ink(3)} opacity={0.8}>
      <path d="M -60,-120 Q 0,-130 60,-120" /><path d="M -45,-100 Q 0,-108 45,-100" />
      <path d="M -105,40 Q -95,75 -70,95" /><path d="M 105,40 Q 95,75 70,95" />
    </g>}
    {/* Augen */}
    {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 62},-28)`}>
      <ellipse rx={eyeRx} ry={eyeRy} fill="#fbfaf6" {...ink(5)} />
      {!blink && <circle cx={px} cy={py} r={pupR} fill={INK} />}
      {!blink && pupR > 9 && <circle cx={px + 4} cy={py - 4} r={3.5} fill="#fff" />}
      {(fear || age > 0) && <path d={`M ${-eyeRx + 4},${eyeRy + 12} Q 0,${eyeRy + 24} ${eyeRx - 4},${eyeRy + 10}`} fill="none" {...ink(3)} />}
      {expr === "smile" && <path d={`M ${-eyeRx},${eyeRy - 2} Q 0,${eyeRy + 10} ${eyeRx},${eyeRy - 2}`} fill={SKIN} stroke="none" />}
      {/* Braue */}
      <path d={`M ${-sd * 8},${-eyeRy - 22 + bi} Q ${sd * 18},${-eyeRy - 36 + (bi + bo) / 2} ${sd * 44},${-eyeRy - 26 + bo}`} fill="none" {...ink(female ? 7 : 11)} />
    </g>)}
    {/* Nase */}
    <path d="M 4,-10 Q 22,40 10,58 Q 0,64 -12,58" fill="none" {...ink(4.5)} />
    {/* Mund */}
    <Mouth expr={expr} talk={talk} />
    {/* Schweiß */}
    {sweat > 0 && [[-110, -120, 0], [118, -90, 17], [-125, 20, 31]].slice(0, Math.ceil(sweat * 3)).map(([sx, sy, o], i) => {
      const t = ((f + o) % 40) / 40; return <path key={i} transform={`translate(${sx},${sy + t * 60})`} d="M 0,-16 C 8,-4 12,6 0,12 C -12,6 -8,-4 0,-16 Z" fill="#f4f6f8" {...ink(3)} opacity={1 - t * 0.6} />;
    })}
    {/* Vorderhaar */}
    {hair === "short" && <path d="M -158,-70 C -175,-180 -90,-250 10,-235 C 110,-245 175,-170 158,-70 C 140,-120 120,-140 95,-150 L 80,-125 L 55,-160 L 25,-130 L 0,-165 L -30,-135 L -60,-165 L -85,-128 L -110,-150 C -135,-130 -150,-105 -158,-70 Z" fill={G.d3} {...ink(6)} />}
    {(hair === "bob" || hair === "bun") && <path d="M -160,-60 C -170,-200 -60,-245 20,-232 C 120,-225 175,-160 162,-60 C 120,-110 70,-130 30,-120 C 0,-140 -60,-150 -100,-120 C -130,-100 -150,-80 -160,-60 Z" fill={G.d2} {...ink(6)} />}
    {hair === "hairnet" && <g><path d="M -165,-50 C -175,-230 175,-230 165,-50 C 120,-95 -120,-95 -165,-50 Z" fill={G.l1} {...ink(6)} />
      <path d="M -165,-50 C -175,-230 175,-230 165,-50 C 120,-95 -120,-95 -165,-50 Z" fill="url(#hatchX)" /></g>}
    {hair === "cap" && <g><path d="M -165,-90 C -160,-230 160,-230 165,-90 Z" fill={G.d3} {...ink(6)} /><path d="M -175,-90 L 175,-90 L 150,-55 L -150,-55 Z" fill={INK} {...ink(5)} /><circle cx={0} cy={-150} r={18} fill={G.l2} {...ink(4)} /></g>}
  </g>;
};

const Mouth: React.FC<{ expr: Expr; talk: number }> = ({ expr, talk }) => {
  if (expr === "shock" || expr === "fear") {
    const h = (expr === "shock" ? 62 : 38) + talk * 10;
    return <g transform="translate(0,112)"><path d={`M -58,0 Q 0,${-h * 0.45} 58,0 Q 40,${h} 0,${h} Q -40,${h} -58,0 Z`} fill={G.d3} {...ink(5.5)} />
      <path d={`M -48,2 Q 0,${-h * 0.38} 48,2 L 44,14 Q 0,${-h * 0.2} -44,14 Z`} fill="#fbfaf6" {...ink(3)} />
      {[-30, -10, 10, 30].map((t) => <line key={t} x1={t} y1={-h * 0.22} x2={t} y2={6} {...ink(2.5)} />)}</g>;
  }
  if (expr === "smile") return <g transform="translate(0,100)"><path d="M -70,-6 Q 0,58 70,-6 Q 0,22 -70,-6 Z" fill="#fbfaf6" {...ink(5)} /><path d="M -70,-6 Q 0,58 70,-6" fill="none" {...ink(6)} /></g>;
  const open = talk * 22;
  if (open > 2) return <g transform="translate(0,108)"><ellipse rx={30} ry={open / 2 + 4} fill={G.d3} {...ink(5)} /></g>;
  const down = expr === "serious" || expr === "suspicious" ? 8 : 0;
  return <path transform="translate(0,110)" d={`M -46,${down} Q 0,${-6 + down * 0.2} 46,${down}`} fill="none" {...ink(6)} />;
};

// Oberkörper unter einem Kopf (Ursprung = Halsansatz)
export const Torso: React.FC<{ x?: number; y?: number; s?: number; kind?: "coat" | "sweater" | "smock"; }> = ({ x = 0, y = 0, s = 1, kind = "coat" }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M -60,-10 L -55,60 L 55,60 L 60,-10 Z" fill={SKIN} {...ink(6)} />
  <path d="M -330,520 C -330,200 -250,90 -70,50 L 0,110 L 70,50 C 250,90 330,200 330,520 Z" fill={kind === "coat" ? G.m : kind === "smock" ? G.l1 : G.d1} {...ink(7)} />
  {kind === "coat" && <g><path d="M -70,50 L -20,240 L -120,160 L -150,80 Z" fill={G.l2} {...ink(6)} /><path d="M 70,50 L 20,240 L 120,160 L 150,80 Z" fill={G.l2} {...ink(6)} /><path d="M -330,520 C -330,200 -250,90 -150,80" fill="none" {...ink(7)} /></g>}
  {kind === "smock" && <path d="M -70,50 L 0,170 L 70,50" fill="none" {...ink(6)} />}
  <path d="M 120,140 C 250,170 330,300 330,520 L 220,520 C 230,350 200,230 120,140 Z" fill="url(#hatch)" />
</g>;

// Hand mit Handschuh (Ursprung = Handgelenk), zeigt nach rechts oben
export const GloveHand: React.FC<{ x?: number; y?: number; s?: number; r?: number }> = ({ x = 0, y = 0, s = 1, r = 0 }) => <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
  <path d="M -260,120 L -40,10 L 10,110 L -220,230 Z" fill={G.l1} {...ink(7)} />
  <path d="M -40,10 C 30,-50 120,-60 170,-30 C 190,-10 180,20 150,25 L 110,25 C 140,40 140,70 110,80 C 140,95 130,125 100,130 C 110,150 90,175 60,170 L 10,110 Z" fill="#eef0f2" {...ink(7)} />
  <path d="M 110,25 L 60,30 M 110,80 L 55,78 M 100,130 L 50,120" fill="none" {...ink(4)} />
  <path d="M 30,-20 C 60,-70 100,-90 120,-80" fill="none" {...ink(5)} />
</g>;

// Wattestäbchen
export const Swab: React.FC<{ x?: number; y?: number; s?: number; r?: number }> = ({ x = 0, y = 0, s = 1, r = 0 }) => <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
  <rect x={-6} y={0} width={12} height={300} fill="#f5f3ee" {...ink(4)} />
  <ellipse cx={0} cy={-8} rx={20} ry={36} fill="#fbfbfb" {...ink(5)} />
  <path d="M -10,-30 Q 0,-20 10,-32 M -12,-5 Q 0,4 12,-8" fill="none" {...ink(2)} opacity={0.6} />
</g>;

// Schnelle Kamerabewegung für ein Panel: leichter Zoom + Drift + optionales Wackeln
export const PanelCam: React.FC<{ d: number; z?: [number, number]; ox?: number; oy?: number; shake?: number; children: React.ReactNode; cx?: number; cy?: number }> = ({ d, z = [1, 1.08], ox = 0, oy = 0, shake = 0, children, cx = 540, cy = 960 }) => {
  const f = useCurrentFrame(); const t = Math.min(1, f / Math.max(1, d));
  const e = 1 - Math.pow(1 - t, 2); const sc = z[0] + (z[1] - z[0]) * e;
  const sx = shake ? Math.sin(f * 2.7) * shake : 0, sy = shake ? Math.cos(f * 3.3) * shake : 0;
  return <g transform={`translate(${cx + ox * e + sx},${cy + oy * e + sy}) scale(${sc}) translate(${-cx},${-cy})`}>{children}</g>;
};

// ───────────── Eigener Stil „Noir in Farbe“ ─────────────
// Pro Szene eine Palette. Graustufen-Welt wird per Gradient-Map eingefärbt (Schatten → Tiefe → Mitte → Licht).
export type Pal = { shadow: string; deep: string; mid: string; light: string; rim: string; accent: string; eye: string };
export const PALS: Record<string, Pal> = {
  night:   { shadow: "#071019", deep: "#13304a", mid: "#3f7487", light: "#f1d69a", rim: "#5fe0d0", accent: "#ff3b4e", eye: "#5fe0d0" },
  case:    { shadow: "#0c0f1c", deep: "#24304f", mid: "#6a7aa0", light: "#e9e1c8", rim: "#ffb547", accent: "#ff3b4e", eye: "#ffb547" },
  crime:   { shadow: "#14050a", deep: "#4a1020", mid: "#a33a3f", light: "#ffd3b8", rim: "#ff5a5a", accent: "#ff2e3d", eye: "#ff5a5a" },
  press:   { shadow: "#090914", deep: "#24234a", mid: "#6b6aa8", light: "#fbf6ff", rim: "#9fb8ff", accent: "#ff3b4e", eye: "#9fb8ff" },
  shock:   { shadow: "#160812", deep: "#5b1f3a", mid: "#e0794e", light: "#ffe9b0", rim: "#ff4d6d", accent: "#ff2e3d", eye: "#ffd23f" },
  factory: { shadow: "#1b2b2a", deep: "#3f6b62", mid: "#a9cbb8", light: "#fff4d6", rim: "#ffb08a", accent: "#ff3b4e", eye: "#2fa58f" },
  paper:   { shadow: "#1b1410", deep: "#4b3a2a", mid: "#b29b7c", light: "#f6ecd6", rim: "#ff3b4e", accent: "#ff2e3d", eye: "#ff3b4e" },
};
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const PalCtx = React.createContext<Pal>(PALS.night);

// Filter: zitternde Linie + Einfärbung. Alles in <Grade> wird umgefärbt; Farbiges (Gesichter, Akzente) bleibt außerhalb.
export const GradeDefs: React.FC<{ pal: Pal; id: string }> = ({ pal, id }) => {
  const f = useCurrentFrame(); const seed = Math.floor(f / 3) % 7;
  const st = [pal.shadow, pal.deep, pal.mid, pal.light].map(hex);
  const tv = (c: number) => st.map((s) => s[c].toFixed(3)).join(" ");
  return <defs>
    <filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={seed} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={3.2} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feColorMatrix in="d" type="saturate" values="0" result="g" />
      <feComponentTransfer in="g"><feFuncR type="table" tableValues={tv(0)} /><feFuncG type="table" tableValues={tv(1)} /><feFuncB type="table" tableValues={tv(2)} /></feComponentTransfer>
    </filter>
    <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><circle cx="8" cy="8" r="3.4" fill={pal.shadow} opacity="0.5" /></pattern>
    <pattern id="dotsL" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><circle cx="8" cy="8" r="2.6" fill={pal.light} opacity="0.35" /></pattern>
  </defs>;
};
export const Grade: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => <g filter={`url(#${id})`}>{children}</g>;

// Atmosphäre: Regen, Staub im Licht, Nebelbänder
export const Rain: React.FC<{ n?: number; c?: string; o?: number; ang?: number }> = ({ n = 70, c = "#cfe8ff", o = 0.35, ang = 0.18 }) => { const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: n }).map((_, i) => { const r = Math.sin(i * 91.7) * 43758.5; const x = ((r - Math.floor(r)) * 1300 - 100 + f * ang * 60) % 1300 - 100; const y = ((i * 137 + f * (55 + (i % 5) * 9)) % 2200) - 150; return <line key={i} x1={x} y1={y} x2={x - 60 * ang} y2={y + 60} stroke={c} strokeWidth={2.5} />; })}</g>; };
export const Dust: React.FC<{ n?: number; c?: string; box?: [number, number, number, number] }> = ({ n = 40, c = "#fff4c8", box = [0, 0, 1080, 1920] }) => { const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const a = Math.sin(i * 12.9898) * 43758.5, b = Math.sin(i * 78.233) * 12345.6; const fx = a - Math.floor(a), fy = b - Math.floor(b);
    const x = box[0] + fx * box[2] + Math.sin(f / 20 + i) * 14, y = box[1] + ((fy * box[3] - f * (0.6 + fx)) % box[3] + box[3]) % box[3]; return <circle key={i} cx={x} cy={y} r={1.5 + fx * 3} fill={c} opacity={0.25 + 0.5 * Math.abs(Math.sin(f / 9 + i))} />; })}</g>; };
export const Fog: React.FC<{ c?: string; y?: number; o?: number }> = ({ c = "#bfe3ff", y = 1300, o = 0.18 }) => { const f = useCurrentFrame();
  return <g opacity={o}>{[0, 1, 2].map((i) => <ellipse key={i} cx={540 + Math.sin(f / 40 + i * 2) * 160} cy={y + i * 120} rx={900} ry={90 + i * 30} fill={c} />)}</g>; };

// Eigenes Gesichtsdesign: kantiger Kopf, harte Schattenhälfte, farbiges Kantenlicht, Mandelaugen mit farbiger Iris.
export const NFace: React.FC<{
  x?: number; y?: number; s?: number; expr?: Expr; look?: [number, number]; blink?: boolean; talk?: number; sweat?: number;
  hair?: Hair; female?: boolean; age?: number; light?: 1 | -1; skin?: string; hairC?: string; tilt?: number; uid: string;
}> = ({ x = 0, y = 0, s = 1, expr = "neutral", look = [0, 0], blink = false, talk = 0, sweat = 0, hair = "short", female = false, age = 0, light = -1, skin = "#e2b896", hairC = "#2a1d1a", tilt = 0, uid }) => {
  const pal = React.useContext(PalCtx); const f = useCurrentFrame();
  const fear = expr === "fear" || expr === "shock";
  const head = female
    ? "M -140,-80 L -120,-185 L -40,-222 L 60,-218 L 128,-178 L 145,-80 L 138,30 L 95,128 L 30,176 L -30,176 L -95,128 L -138,30 Z"
    : "M -150,-80 L -132,-190 L -45,-228 L 60,-224 L 138,-182 L 152,-80 L 150,40 L 112,138 L 40,186 L -40,186 L -112,138 L -150,40 Z";
  const eyeH = blink ? 2 : expr === "shock" ? 44 : expr === "fear" ? 34 : expr === "suspicious" ? 12 : expr === "smile" ? 13 : 24;
  const eyeW = expr === "shock" ? 46 : 40;
  const irisR = expr === "shock" ? 8 : expr === "fear" ? 11 : 17;
  const trem = fear ? Math.sin(f * 2.1) * 2.5 : 0;
  const ix = look[0] * 12 + trem, iy = look[1] * 7;
  const brow: Record<Expr, [number, number]> = { neutral: [0, 0], serious: [18, -8], fear: [-24, 10], shock: [-36, -12], smile: [-6, -4], suspicious: [16, -4] };
  const [bi, bo] = brow[expr]; const L = light;
  // Schattenform auf der lichtabgewandten Seite (Spiegelung über L)
  const shadowPath = `M ${-L * 20},-230 C ${-L * 10},-150 ${-L * 40},-90 ${-L * 30},-40 C ${-L * 20},10 ${-L * 60},40 ${-L * 30},90 C ${-L * 10},130 ${-L * 30},170 ${-L * 10},200 L ${-L * 300},200 L ${-L * 300},-240 Z`;
  return <g transform={`translate(${x},${y}) rotate(${tilt}) scale(${s})`}>
    <defs><clipPath id={`hc-${uid}`}><path d={head} /></clipPath></defs>
    {hair === "bob" && <path d="M -170,-60 L -150,-200 L -40,-250 L 70,-246 L 160,-196 L 178,-60 L 186,150 L 120,170 L 122,40 L -122,40 L -120,170 L -186,150 Z" fill={hairC} stroke={INK} strokeWidth={7} strokeLinejoin="round" />}
    {hair === "bun" && <circle cx={0} cy={-230} r={58} fill={hairC} {...ink(6)} />}
    {/* Ohren */}
    {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 145},-40 L ${sd * 172},-30 L ${sd * 175},30 L ${sd * 145},40 Z`} fill={sd === L ? skin : pal.deep} {...ink(5)} />)}
    {/* Hals */}
    <path d="M -55,150 L -55,260 L 55,260 L 55,150 Z" fill={skin} {...ink(6)} /><path d={`M ${-L * 0},160 L ${-L * 55},160 L ${-L * 55},260 L ${-L * 0},260 Z`} fill={pal.shadow} opacity={0.6} />
    {/* Kopf + Schatten + Kantenlicht */}
    <path d={head} fill={skin} />
    <g clipPath={`url(#hc-${uid})`}>
      <path d={shadowPath} fill={pal.shadow} opacity={0.72} />
      <path d={shadowPath} fill="url(#dots)" opacity={0.6} />
    </g>
    <RimEdge head={head} L={L} uid={uid} />
    <path d={head} fill="none" {...ink(7)} />
    {/* Wangenknochen-Kante */}
    <path d={`M ${L * 105},40 L ${L * 70},85`} {...ink(4)} fill="none" />
    <path d={`M ${-L * 105},40 L ${-L * 70},85`} {...ink(4)} fill="none" />
    {age > 0 && <g fill="none" {...ink(3)} opacity={0.75}><path d="M -60,-130 L 60,-130" /><path d="M -40,-110 L 40,-110" /></g>}
    {/* Augen */}
    {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 60},-42)`}>
      <path d={`M ${-eyeW},0 Q 0,${-eyeH * 1.15} ${eyeW},0 Q 0,${eyeH * 0.95} ${-eyeW},0 Z`} fill="#fffaf0" {...ink(4.5)} />
      {!blink && <g><circle cx={ix} cy={iy} r={irisR} fill={pal.eye} {...ink(3)} /><circle cx={ix} cy={iy} r={irisR * 0.45} fill={INK} /><rect x={ix + irisR * 0.2} y={iy - irisR * 0.7} width={5} height={5} fill="#fff" transform={`rotate(45,${ix + irisR * 0.2 + 2.5},${iy - irisR * 0.7 + 2.5})`} /></g>}
      <path d={`M ${-eyeW - 6},4 Q 0,${-eyeH * 1.25 - 4} ${eyeW + 6},4`} fill="none" {...ink(7)} />
      {(fear || age > 0) && <path d={`M ${-eyeW + 8},${eyeH * 0.6 + 10} L ${eyeW - 10},${eyeH * 0.6 + 14}`} fill="none" {...ink(3)} />}
      <path d={`M ${-sd * 10},${-eyeH - 26 + bi} L ${sd * 50},${-eyeH - 30 + bo}`} fill="none" {...ink(female ? 8 : 13)} />
    </g>)}
    {/* Nase: kantiger Keil mit Schatten */}
    <path d={`M 0,-20 L ${-L * 26},60 L 0,70 Z`} fill={pal.shadow} opacity={0.55} />
    <path d={`M 0,-20 L ${-L * 26},60 L 0,70`} fill="none" {...ink(4.5)} />
    <Mouth expr={expr} talk={talk} />
    {sweat > 0 && [[-110, -130, 0], [118, -100, 17], [-125, 10, 31]].slice(0, Math.ceil(sweat * 3)).map(([sx, sy, o], i) => { const t = ((f + o) % 40) / 40;
      return <path key={i} transform={`translate(${sx},${sy + t * 60})`} d="M 0,-18 C 9,-4 13,7 0,13 C -13,7 -9,-4 0,-18 Z" fill="#dff6ff" {...ink(3)} opacity={1 - t * 0.6} />; })}
    {/* Haare mit farbigem Glanzstreifen */}
    {hair === "short" && <g><path d="M -158,-70 L -150,-190 L -60,-250 L 60,-252 L 150,-200 L 160,-70 L 128,-130 L 96,-112 L 70,-160 L 30,-126 L -10,-170 L -48,-128 L -84,-166 L -110,-118 Z" fill={hairC} {...ink(7)} />
      <path d={`M ${L * 120},-150 L ${L * 60},-228`} stroke={pal.rim} strokeWidth={9} strokeLinecap="round" opacity={0.85} /></g>}
    {(hair === "bob" || hair === "bun") && <g><path d="M -165,-50 L -150,-200 L -40,-250 L 70,-246 L 160,-196 L 170,-50 L 120,-120 L 40,-140 L -30,-120 L -110,-130 Z" fill={hairC} {...ink(7)} />
      <path d={`M ${L * 125},-150 L ${L * 70},-220`} stroke={pal.rim} strokeWidth={9} strokeLinecap="round" opacity={0.85} /></g>}
    {hair === "hairnet" && <g><path d="M -168,-60 L -150,-205 L -40,-255 L 70,-250 L 162,-200 L 170,-60 C 100,-110 -100,-110 -168,-60 Z" fill="#eef3f1" {...ink(6)} /><path d="M -168,-60 L -150,-205 L -40,-255 L 70,-250 L 162,-200 L 170,-60 C 100,-110 -100,-110 -168,-60 Z" fill="url(#hatchX)" opacity={0.6} /></g>}
  </g>;
};
const RimEdge: React.FC<{ head: string; L: number; uid: string }> = ({ head, L, uid }) => {
  const pal = React.useContext(PalCtx);
  // farbige Kontur auf der Schattenseite: Kopf-Outline, auf die Schattenhälfte beschnitten
  return <g><defs><clipPath id={`rc-${uid}`}><rect x={L > 0 ? -400 : -20} y={-400} width={420} height={800} /></clipPath></defs>
    <path d={head} fill="none" stroke={pal.rim} strokeWidth={14} clipPath={`url(#rc-${uid})`} transform={`translate(${-L * 4},0)`} /></g>;
};
