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
