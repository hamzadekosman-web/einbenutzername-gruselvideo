// Figuren des Remakes. Alle Figuren: Füße bei (0,0), nach oben negativ, in 1080x1920-Einheiten.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Monster, Eyes, Teeth } from "../kit/Monster";
import { Human } from "../kit/Human";
import { rnd } from "../kit/anim";

const INK = "#0d0d12";
export const G = (x: number, y: number, s = 1, rot = 0, flip = false) => `translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`;

// ---------------- Menschen ----------------
export const SKIN = "#9c8de0";
type KidP = { x: number; y: number; s?: number; face?: "calm" | "scared" | "terrified" | "smile" | "sad"; facing?: "front" | "left" | "right"; pose?: "idle" | "walk" | "run" | "hide" | "point" | "reach"; look?: number };
export const KidGreen: React.FC<KidP> = ({ s = 0.62, face = "smile", ...p }) =>
  <Human {...p} s={s} face={face} skin={SKIN} shirt="#c9343a" pants="#23283f" hat="beanie" hatColor="#3f9a4a" hair="short" hairColor="#3a2416" />;
export const KidYellow: React.FC<KidP> = ({ s = 0.5, face = "smile", ...p }) =>
  <Human {...p} s={s} face={face} skin={SKIN} shirt="#3a73c9" pants="#2b3a66" hat="beanie" hatColor="#d9a52a" hair="short" hairColor="#5a3a1e" />;

// Puffer-Streifen + Bommel-Highlight über den Kit-Menschen (für Nahaufnahmen)
export const BigKidFace: React.FC<{ hat: string; jacket: string; face: "smile" | "scared" | "suspicious" | "terrified" | "relieved"; sweat?: boolean; mouth?: number }> = ({ hat, jacket, face, sweat, mouth = 0 }) => {
  const f = useCurrentFrame(); const blink = f % 90 > 86 ? 0.15 : 1;
  const big = face === "scared" || face === "terrified";
  return <g>
    <path d="M-260 760 L-230 330 Q0 270 230 330 L260 760Z" fill={jacket} />
    {[400, 480, 560, 640, 720].map((yy) => <path key={yy} d={`M-240 ${yy} Q0 ${yy + 24} 240 ${yy}`} stroke="rgba(0,0,0,0.25)" strokeWidth={8} fill="none" />)}
    <rect x={-14} y={330} width={28} height={430} fill="rgba(0,0,0,0.2)" />
    <circle cx={0} cy={60} r={270} fill={SKIN} />
    <path d="M-262 40 A262 262 0 0 1 262 40 L250 -40 Q0 -120 -250 -40Z" fill="#5a3a1e" />
    <path d="M-280 -10 A280 280 0 0 1 280 -10Z" fill={hat} transform="translate(0,-40)" />
    <rect x={-290} y={-90} width={580} height={80} rx={30} fill={hat} /><path d="M-290 -50 L290 -50" stroke="rgba(0,0,0,0.15)" strokeWidth={10} />
    <circle cx={0} cy={-340} r={60} fill="#f2f2f2" />
    {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 95},60) scale(1,${face === "suspicious" ? 0.55 : blink})`}>
      <circle r={big ? 82 : 66} fill="#fff" stroke={INK} strokeWidth={8} />
      {face === "suspicious" && <rect x={-90} y={-95} width={180} height={70} fill={SKIN} />}
      <circle cx={face === "suspicious" ? 28 : 0} cy={big ? 0 : 6} r={big ? 14 : 20} fill={INK} />
    </g>)}
    {face === "smile" && <path d="M-50 190 Q0 240 50 190" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />}
    {face === "relieved" && <path d="M-40 200 Q0 220 40 200" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />}
    {face === "suspicious" && <path d="M-40 205 L40 195" stroke={INK} strokeWidth={10} strokeLinecap="round" />}
    {big && <ellipse cx={0} cy={205} rx={22 + mouth * 10} ry={28 + mouth * 22} fill="#3a0d0d" />}
    {sweat && <path d="M215 -10 Q240 40 215 60 Q190 40 215 -10Z" fill="#8fd0ff" stroke="#3a7fc0" strokeWidth={4} />}
  </g>;
};

// ---------------- Aufblasbarer Santa ----------------
export const Santa: React.FC<{ x: number; y: number; s?: number; wave?: boolean; deflate?: number; tint?: number }> = ({ x, y, s = 1, wave = true, deflate = 0 }) => {
  const f = useCurrentFrame(); const a = wave ? Math.sin(f / 9) * 22 : 0; const sq = 1 - deflate * 0.85; const wob = Math.sin(f / 25) * 2;
  if (deflate >= 1) return <g transform={G(x, y, s)}>
    <path d="M-260 0 Q-240 -70 -120 -60 Q0 -95 130 -55 Q250 -70 270 0Z" fill="#c8202a" stroke={INK} strokeWidth={8} />
    <path d="M-120 -40 Q0 -70 120 -40" stroke="#f3f3f3" strokeWidth={22} fill="none" /><rect x={-40} y={-50} width={80} height={24} fill="#111" /><rect x={-18} y={-50} width={36} height={24} fill="none" stroke="#e0b23a" strokeWidth={6} />
    <ellipse cx={210} cy={-20} rx={70} ry={30} fill="#f3e0d0" stroke={INK} strokeWidth={6} /><path d="M250 -30 Q300 -40 320 -5" stroke="#c8202a" strokeWidth={30} fill="none" />
  </g>;
  return <g transform={`${G(x, y, s)} scale(1,${sq}) rotate(${wob})`}>
    <ellipse cx={0} cy={-10} rx={200} ry={22} fill="rgba(0,0,0,0.3)" />
    <rect x={-120} y={-120} width={90} height={120} rx={20} fill="#151515" /><rect x={30} y={-120} width={90} height={120} rx={20} fill="#151515" />
    <path d="M-190 -120 Q-230 -420 -140 -560 Q0 -620 140 -560 Q230 -420 190 -120 Q0 -90 -190 -120Z" fill="#d1222c" stroke={INK} strokeWidth={9} />
    <path d="M-200 -160 Q0 -120 200 -160 L196 -120 Q0 -82 -196 -120Z" fill="#f3f3f3" />
    <rect x={-22} y={-560} width={44} height={400} fill="#f3f3f3" />
    <rect x={-205} y={-330} width={410} height={60} fill="#151515" /><rect x={-50} y={-338} width={100} height={76} rx={6} fill="none" stroke="#e7b93a" strokeWidth={14} />
    <g transform={`translate(-170,-480) rotate(${20})`}><rect x={-40} y={0} width={80} height={220} rx={40} fill="#d1222c" stroke={INK} strokeWidth={8} /><circle cy={230} r={44} fill="#f3f3f3" stroke={INK} strokeWidth={6} /></g>
    <g transform={`translate(170,-500) rotate(${-150 + a})`}><rect x={-40} y={0} width={80} height={220} rx={40} fill="#d1222c" stroke={INK} strokeWidth={8} /><circle cy={230} r={46} fill="#f3f3f3" stroke={INK} strokeWidth={6} /></g>
    <g transform="translate(0,-700)">
      <circle r={130} fill="#f6d9c4" stroke={INK} strokeWidth={9} />
      <path d="M-130 0 Q-150 190 0 220 Q150 190 130 0 Q70 60 0 40 Q-70 60 -130 0Z" fill="#f4f4f4" stroke={INK} strokeWidth={8} />
      <path d="M-60 40 Q-30 20 0 40 Q30 20 60 40" stroke="#ddd" strokeWidth={22} fill="none" strokeLinecap="round" />
      <circle cx={-45} cy={-8} r={13} fill={INK} /><circle cx={45} cy={-8} r={13} fill={INK} /><circle cx={0} cy={15} r={22} fill="#e98a8a" />
      <path d="M-140 -90 Q-40 -200 120 -140 Q190 -90 200 10 Z" fill="#d1222c" stroke={INK} strokeWidth={8} />
      <rect x={-150} y={-105} width={290} height={50} rx={25} fill="#f3f3f3" stroke={INK} strokeWidth={6} /><circle cx={200} cy={20} r={36} fill="#f3f3f3" stroke={INK} strokeWidth={6} />
    </g>
  </g>;
};

// ---------------- Sack ----------------
export const Sack: React.FC<{ x: number; y: number; s?: number; state?: "closed" | "open" | "torn" | "bulge" | "bones"; wobble?: number; pulse?: boolean }> = ({ x, y, s = 1, state = "closed", wobble = 0 }) => {
  const f = useCurrentFrame(); const w = Math.sin(f / 3) * wobble * 8;
  const fat = state === "bulge" ? 1.15 : 1;
  return <g transform={`${G(x, y, s)} rotate(${w})`}>
    <ellipse cx={0} cy={0} rx={170 * fat} ry={20} fill="rgba(0,0,0,0.3)" />
    <path d={`M${-150 * fat} -20 Q${-200 * fat} -260 ${-70} -380 L70 -380 Q${200 * fat} -260 ${150 * fat} -20 Q0 10 ${-150 * fat} -20Z`} fill="#9a6a3a" stroke={INK} strokeWidth={9} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-120 + i * 70} -40 q-10 -150 10 -300`} stroke="rgba(0,0,0,0.12)" strokeWidth={6} fill="none" />)}
    <rect x={20} y={-210} width={70} height={60} fill="#b8864e" stroke={INK} strokeWidth={6} transform="rotate(-8 55 -180)" />
    {state === "open" || state === "bones" ? <><ellipse cx={0} cy={-385} rx={110} ry={34} fill="#140b05" stroke={INK} strokeWidth={8} />
      {state === "bones" && [-50, 0, 45].map((bx, i) => <g key={i} transform={`translate(${bx},-400) rotate(${-30 + i * 30})`}><rect x={-8} y={-90} width={16} height={90} fill="#efe8d6" /><circle cx={-8} cy={-92} r={11} fill="#efe8d6" /><circle cx={8} cy={-92} r={11} fill="#efe8d6" /></g>)}</> :
      <><path d="M-70 -380 Q0 -430 70 -380 L50 -420 Q0 -440 -50 -420Z" fill="#9a6a3a" stroke={INK} strokeWidth={7} /><path d="M-60 -395 L60 -395" stroke="#5a3a1a" strokeWidth={12} /></>}
    {state === "torn" && <><path d="M-60 -250 L-20 -190 L-70 -140 L-10 -90 L-60 -40" stroke="#140b05" strokeWidth={34} fill="none" strokeLinejoin="round" /><path d="M-95 -210 L-130 -230 M-100 -120 L-140 -110" stroke={INK} strokeWidth={6} /></>}
  </g>;
};

// ---------------- RUSSHORN (ersetzt Krampus) ----------------
export type RussP = { x: number; y: number; s?: number; mouth?: number; tongue?: number; armsUp?: number; noArmR?: boolean; noArmL?: boolean; bells?: boolean; facing?: 1 | -1; tilt?: number };
export const Russhorn: React.FC<RussP> = ({ x, y, s = 0.55, mouth = 0.5, tongue = 0.7, armsUp = 0, noArmR, noArmL, bells = true, facing = 1, tilt = 0 }) => {
  const f = useCurrentFrame();
  return <g>
    <Monster x={x} y={y} s={s} kind="beast" fur horns="curl" hornColor="#1d1d22" tongueColor="#4a1d5e" tongue={tongue} chains mouth={mouth} eyes="#ff8a1a" armsUp={armsUp} blood={false} bells={bells} noArmR={noArmR} noArmL={noArmL} furC="#1f1c1f" furC2="#3a3438" skin="#4a3a3f" facing={facing} headTilt={tilt} />
    {/* glimmende Funken im Fell */}
    {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={x + (rnd(i) - 0.5) * 380 * s} cy={y - (300 + rnd(i + 4) * 600) * s} r={4 * s / 0.55} fill="#ff9a2a" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 7 + i))} />)}
  </g>;
};
export const RussFace: React.FC<{ mouth?: number; tongue?: number }> = ({ mouth = 0.9, tongue = 1 }) =>
  <g transform="translate(540,1250) scale(2.9)"><Russhorn x={0} y={940} s={1} mouth={mouth} tongue={tongue} bells={false} /></g>;

// ---------------- HÄNGLING (ersetzt The Rake) ----------------
export const Haengling: React.FC<{ x: number; y: number; s?: number; rot?: number; mouth?: number; frozen?: boolean; reach?: number }> = ({ x, y, s = 1, rot = 0, mouth = 0.5, frozen, reach = 0 }) => {
  const f = useCurrentFrame(); const tw = frozen ? Math.sin(f * 3) * 1.5 : Math.sin(f / 6) * 10;
  const C = "#e4e2dc", SH = "#a8a6a0";
  const limb = (pts: number[][], w: number) => <path d={"M" + pts.map((p) => p.join(" ")).join(" L")} stroke={C} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  return <g transform={G(x, y, s, rot)}>
    {limb([[-40, -380], [-150, -200], [-110, 0]], 34)}{limb([[40, -380], [150, -200], [110, 0]], 34)}
    <path d="M-80 -720 Q-110 -540 -60 -380 L60 -380 Q110 -540 80 -720Z" fill={C} stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M-55 ${-680 + i * 40} Q0 ${-668 + i * 40} 55 ${-680 + i * 40}`} stroke={SH} strokeWidth={6} fill="none" />)}
    <path d="M-80 -400 L80 -400 L95 -330 L-95 -330Z" fill="#7a7872" />
    {[-1, 1].map((d) => <g key={d}>{limb([[d * 70, -700], [d * (220 + reach * 40), -620 + tw * d], [d * (300 + reach * 80), -820 - reach * 120]], 30)}
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M${d * (300 + reach * 80)} ${-820 - reach * 120} l${d * (30 + k * 18)} ${-70 + k * 22}`} stroke={C} strokeWidth={10} strokeLinecap="round" />)}</g>)}
    <g transform={`translate(0,-840) rotate(${frozen ? 0 : tw * 0.5})`}>
      <ellipse rx={95} ry={125} fill={C} stroke={INK} strokeWidth={8} />
      {[-1, 1].map((d) => <g key={d}><ellipse cx={d * 40} cy={-15} rx={32} ry={40} fill="#3f4656" stroke={INK} strokeWidth={6} /><circle cx={d * 40} cy={-10} r={10} fill="#cfd6e6" /></g>)}
      <Teeth cx={0} cy={55} w={110} open={mouth * 0.5} n={12} gum={false} />
    </g>
  </g>;
};

// ---------------- EISGERIPPE (ersetzt Wendigo) ----------------
export const Eisgerippe: React.FC<{ x: number; y: number; s?: number; crawl?: boolean; collapse?: number; upright?: boolean }> = ({ x, y, s = 1, crawl = true, collapse = 0, upright }) => {
  const f = useCurrentFrame(); const st = crawl ? Math.sin(f / 5) : 0; const I = "#cfe6f5", D = "#6f9ab8";
  const drop = collapse * 200;
  const bone = (x1: number, y1: number, x2: number, y2: number, w = 18) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={I} strokeWidth={w} strokeLinecap="round" />;
  if (upright) return <g transform={G(x, y, s)}>
    {bone(-40, -420, -60, 0)}{bone(40, -420, 60, 0)}
    <path d="M0 -900 L0 -420" stroke={I} strokeWidth={26} />
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M-90 ${-840 + i * 60} Q0 ${-800 + i * 60} 90 ${-840 + i * 60}`} stroke={I} strokeWidth={14} fill="none" />)}
    {[-1, 1].map((d) => <g key={d}>{bone(d * 80, -880, d * 160, -600)}{bone(d * 160, -600, d * 140, -380, 14)}</g>)}
    <g transform="translate(0,-1030)"><path d="M-60 -40 Q0 -90 60 -40 L50 120 Q0 160 -50 120Z" fill={I} stroke={INK} strokeWidth={7} />
      {[-1, 1].map((d) => <circle key={d} cx={d * 30} cy={-5} r={20} fill="#0d1a2a" />)}{[-1, 1].map((d) => <circle key={d} cx={d * 30} cy={-5} r={7} fill="#8fe0ff" />)}
      {Array.from({ length: 6 }).map((_, i) => <polygon key={i} points={`${-40 + i * 16},110 ${-32 + i * 16},110 ${-36 + i * 16},145`} fill="#fff" />)}</g>
    <circle cx={0} cy={-930} r={90} fill="rgba(200,240,255,0.12)" />
  </g>;
  return <g transform={G(x, y, s)}>
    <g transform={`translate(0,${drop}) rotate(${collapse * 8})`}>
      {[-1, 1].map((d, i) => <g key={d}>{bone(d * 180, -260, d * (230 + st * 40 * d), -100)}{bone(d * (230 + st * 40 * d), -100, d * (260 + st * 30), 0, 14)}
        {bone(d * -150, -240, d * -(200 - st * 40 * d), -90)}{bone(d * -(200 - st * 40 * d), -90, d * -220, 0, 14)}</g>)}
      <path d={`M-260 ${-270 + collapse * 60} Q0 ${-330} 260 -280`} stroke={I} strokeWidth={26} fill="none" />
      {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M${-190 + i * 55} -290 q-10 80 ${10} ${110 - collapse * 60}`} stroke={I} strokeWidth={12} fill="none" />)}
      <g transform={`translate(300,-300) rotate(${20 + collapse * 40})`}>
        <path d="M-40 -60 Q30 -90 150 -40 L190 30 Q120 60 20 40 Q-40 20 -40 -60Z" fill={I} stroke={INK} strokeWidth={7} />
        <circle cx={40} cy={-30} r={20} fill="#0d1a2a" /><circle cx={40} cy={-30} r={7} fill="#8fe0ff" />
        {Array.from({ length: 6 }).map((_, i) => <polygon key={i} points={`${80 + i * 18},35 ${88 + i * 18},35 ${84 + i * 18},70`} fill="#fff" />)}
      </g>
      <circle cx={360} cy={-260} r={50 + Math.sin(f / 6) * 10} fill="rgba(220,240,255,0.3)" />
    </g>
  </g>;
};

// ---------------- KETTENHUND (ersetzt Dogman) ----------------
export const Kettenhund: React.FC<{ x: number; y: number; s?: number; mouth?: number }> = ({ x, y, s = 0.5, mouth = 0.6 }) =>
  <Monster x={x} y={y} s={s} kind="beast" fur horns="none" ears collar eyes="#ff2a1a" mouth={mouth} blood={false} furC="#141416" furC2="#2c2c30" skin="#2a2226" />;
export const HoundRun: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame(); const g = Math.sin(f * 0.8);
  return <g transform={G(x, y, s)}>
    <ellipse cx={0} cy={-200} rx={230} ry={120} fill="#151518" stroke={INK} strokeWidth={8} />
    {[-150, -60, 80, 170].map((lx, i) => <path key={i} d={`M${lx} -150 L${lx + (i % 2 ? g : -g) * 60} 0`} stroke="#151518" strokeWidth={48} strokeLinecap="round" />)}
    <g transform="translate(0,-310)"><ellipse rx={120} ry={110} fill="#1b1b1f" stroke={INK} strokeWidth={8} />{[-1, 1].map((d) => <polygon key={d} points={`${d * 50},-80 ${d * 120},-200 ${d * 110},-40`} fill="#1b1b1f" />)}
      {[-1, 1].map((d) => <g key={d}><circle cx={d * 45} cy={-10} r={28} fill="rgba(255,40,30,0.3)" /><circle cx={d * 45} cy={-10} r={14} fill="#ff2a1a" /></g>)}
      <Teeth cx={0} cy={50} w={150} open={0.5} n={10} /></g>
    <rect x={-120} y={-240} width={240} height={30} rx={14} fill="#222" />
  </g>;
};

// ---------------- STIMMENDIEB (ersetzt Skinwalker) ----------------
export const MaskFace: React.FC<{ open?: number; glow?: string }> = ({ open = 0, glow = "#ff8a1a" }) => {
  const f = useCurrentFrame();
  return <g>
    {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${-170 + i * 26} -150 q${Math.sin(f / 13 + i) * 14} 220 ${Math.sin(f / 11 + i) * 18} ${360 + rnd(i) * 140}`} stroke="#0c0c10" strokeWidth={18} fill="none" strokeLinecap="round" />)}
    <path d="M-140 -170 Q0 -260 140 -170 Q170 20 110 170 Q0 250 -110 170 Q-170 20 -140 -170Z" fill="#efe9df" stroke={INK} strokeWidth={9} />
    <path d="M-40 -210 L-20 -150 L-50 -110 L-25 -60 M70 -190 L50 -140 L80 -100" stroke="#8a8478" strokeWidth={5} fill="none" />
    <Eyes cx={0} cy={-40} gap={62} r={26} color={glow} slant={10} style="slit" />
    {open > 0.05 ? <Teeth cx={0} cy={90} w={200} open={open} n={14} gum={false} /> :
      <g><path d="M-100 90 Q0 150 100 90" stroke={INK} strokeWidth={8} fill="none" />{Array.from({ length: 9 }).map((_, i) => { const t = i / 8; const px = -100 + t * 200, py = 90 + Math.sin(t * Math.PI) * 30; return <path key={i} d={`M${px - 10} ${py - 14} L${px + 10} ${py + 14}`} stroke={INK} strokeWidth={5} />; })}</g>}
  </g>;
};
export const Stimmendieb: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 0 }) =>
  <g transform={G(x, y, s)}>
    {[-1, 1].map((d) => <line key={d} x1={d * 40} y1={-400} x2={d * 50} y2={0} stroke="#2a2a30" strokeWidth={40} strokeLinecap="round" />)}
    <path d="M-150 -820 Q-200 -500 -230 -260 L-180 -300 L-150 -220 L-90 -290 L-40 -210 L20 -290 L80 -210 L130 -300 L190 -230 L230 -270 Q200 -500 150 -820Z" fill="#45454e" stroke={INK} strokeWidth={8} />
    {[-1, 1].map((d) => <path key={d} d={`M${d * 130} -790 L${d * 220} -540 L${d * 210} -360`} stroke="#45454e" strokeWidth={50} fill="none" strokeLinecap="round" />)}
    <g transform="translate(0,-1000) scale(0.9)"><MaskFace open={open} /></g>
  </g>;
export const FoxForm: React.FC<{ x: number; y: number; s?: number; flip?: boolean }> = ({ x, y, s = 1, flip }) => {
  const f = useCurrentFrame(); const st = Math.sin(f / 5);
  return <g transform={G(x, y, s, 0, flip)}>
    {[-160, -100, 110, 170].map((lx, i) => <path key={i} d={`M${lx} -230 L${lx + (i % 2 ? st : -st) * 40} -110 L${lx + 10} 0`} stroke="#d9d2c4" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
    <path d="M-220 -250 Q0 -330 210 -260 Q220 -200 180 -190 Q0 -230 -200 -190Z" fill="#5a4a40" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${-150 + i * 55} -280 q5 40 0 70`} stroke="#d9d2c4" strokeWidth={9} />)}
    <path d="M-220 -240 Q-320 -300 -360 -200" stroke="#5a4a40" strokeWidth={26} fill="none" strokeLinecap="round" />
    <g transform="translate(260,-300) scale(0.45)"><MaskFace /></g>
  </g>;
};

// ---------------- NACHTAUGE (ersetzt Mothman) ----------------
export const Nachtauge: React.FC<{ x: number; y: number; s?: number; wings?: number; eyeGlow?: number; sil?: boolean }> = ({ x, y, s = 1, wings = 1, eyeGlow = 1, sil }) => {
  const f = useCurrentFrame(); const fl = Math.sin(f / 4) * 14 * wings;
  const B = sil ? "#07070b" : "#3a2a20";
  return <g transform={G(x, y, s)}>
    {[-1, 1].map((d) => <g key={d} transform={`rotate(${d * (fl - 10)} ${d * 80} -600)`}>
      <path d={`M${d * 80} -700 Q${d * 420} -900 ${d * 520} -560 Q${d * 440} -420 ${d * 300} -460 Q${d * 220} -380 ${d * 90} -470Z`} fill={sil ? B : "#5a4232"} stroke={INK} strokeWidth={8} />
      {!sil && <><circle cx={d * 330} cy={-630} r={46} fill="#d8c8a8" /><circle cx={d * 330} cy={-630} r={22} fill="#2a1a10" /></>}</g>)}
    <path d="M-120 -80 Q-170 -400 -90 -700 Q0 -760 90 -700 Q170 -400 120 -80 Q0 -40 -120 -80Z" fill={B} stroke={INK} strokeWidth={8} />
    {!sil && Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${-90 + (i % 5) * 45} ${-560 + Math.floor(i / 5) * 140} q20 30 40 0`} stroke="#5a4232" strokeWidth={8} fill="none" />)}
    {!sil && <path d="M-170 -720 L-120 -640 L-170 -600 L-110 -580 L-150 -520 L0 -560 L150 -520 L110 -580 L170 -600 L120 -640 L170 -720 Q0 -660 -170 -720Z" fill="#e6d6b0" stroke={INK} strokeWidth={6} />}
    <g transform="translate(0,-830)">
      <ellipse rx={150} ry={130} fill={B} stroke={INK} strokeWidth={8} />
      {[-1, 1].map((d) => <polygon key={d} points={`${d * 70},-100 ${d * 150},-230 ${d * 130},-70`} fill={B} stroke={INK} strokeWidth={6} />)}
      {[-1, 1].map((d) => <g key={d}><circle cx={d * 62} cy={0} r={90 * eyeGlow} fill="rgba(255,40,30,0.25)" /><circle cx={d * 62} cy={0} r={58} fill="#ff2a1a" opacity={eyeGlow} stroke={INK} strokeWidth={6} /><circle cx={d * 62 - 18} cy={-18} r={14} fill="#ffb0a0" opacity={eyeGlow} /></g>)}
      {!sil && <polygon points="-16,50 16,50 0,90" fill="#c9a24a" />}
    </g>
  </g>;
};

// ---------------- BRUMM (ersetzt Bigfoot) ----------------
export const Brumm: React.FC<{ x: number; y: number; s?: number; armsUp?: number; hold?: React.ReactNode; roar?: number; flip?: boolean }> = ({ x, y, s = 1, armsUp = 0, hold, roar = 0.3, flip }) => {
  const f = useCurrentFrame(); const W = "#e8eef6", Sh = "#b9c6da";
  const fur = (n: number, x0: number, y0: number, w: number, h: number, seed: number) => Array.from({ length: n }).map((_, i) => { const px = x0 + rnd(i + seed) * w, py = y0 + rnd(i * 5 + seed) * h; return <path key={i} d={`M${px} ${py} q${Math.sin(f / 14 + i) * 5} 25 -4 50`} stroke={i % 3 ? Sh : "#fff"} strokeWidth={7} fill="none" strokeLinecap="round" />; });
  const ay = -560 - armsUp * 380;
  return <g transform={G(x, y, s, 0, flip)}>
    {[-1, 1].map((d) => <rect key={d} x={d * 90 - 55} y={-320} width={110} height={320} rx={50} fill={W} stroke={INK} strokeWidth={8} />)}
    {[-1, 1].map((d) => <ellipse key={d} cx={d * 95} cy={-10} rx={80} ry={30} fill="#7a8aa6" />)}
    <path d="M-250 -280 Q-300 -700 -120 -860 Q0 -900 120 -860 Q300 -700 250 -280 Q0 -230 -250 -280Z" fill={W} stroke={INK} strokeWidth={9} />
    {fur(50, -220, -820, 440, 520, 3)}
    <path d="M-120 -820 Q-60 -860 0 -840" stroke="#5f8a4a" strokeWidth={22} fill="none" opacity={0.7} />
    {[-1, 1].map((d) => <g key={d}><path d={`M${d * 210} -720 Q${d * 330} ${(-720 + ay) / 2} ${d * 300} ${ay}`} stroke={W} strokeWidth={110} fill="none" strokeLinecap="round" />
      <circle cx={d * 300} cy={ay} r={70} fill="#9fb0c8" stroke={INK} strokeWidth={7} /></g>)}
    {hold && <g transform={`translate(0,${ay})`}>{hold}</g>}
    <g transform="translate(0,-940)">
      <ellipse rx={170} ry={150} fill={W} stroke={INK} strokeWidth={8} />{fur(20, -150, -140, 300, 120, 9)}
      <path d="M-120 -20 Q-130 110 0 130 Q130 110 120 -20 Q0 -60 -120 -20Z" fill="#8a9cc0" stroke={INK} strokeWidth={6} />
      <path d="M-100 -30 L-20 -10 M100 -30 L20 -10" stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <circle cx={-55} cy={10} r={14} fill={INK} /><circle cx={55} cy={10} r={14} fill={INK} />
      <ellipse cx={0} cy={50} rx={38} ry={30} fill="#5f6f90" />
      <ellipse cx={0} cy={100} rx={60} ry={14 + roar * 30} fill="#2a1016" />
      {[-1, 1].map((d) => <polygon key={d} points={`${d * 45},${92} ${d * 60},${92} ${d * 52},${50}`} fill="#fff" />)}
    </g>
  </g>;
};
export const Lamppost: React.FC<{ x: number; y: number; s?: number; rot?: number; lit?: boolean }> = ({ x, y, s = 1, rot = 0, lit = true }) =>
  <g transform={G(x, y, s, rot)}>
    <rect x={-14} y={-620} width={28} height={620} fill="#14161c" /><rect x={-30} y={-30} width={60} height={30} fill="#14161c" />
    <path d="M-50 -620 L50 -620 L35 -700 L-35 -700Z" fill="#14161c" /><rect x={-32} y={-690} width={64} height={60} fill={lit ? "#ffe3a0" : "#555"} />
    {lit && <circle cx={0} cy={-660} r={120} fill="rgba(255,220,140,0.18)" />}
  </g>;

// ---------------- NEBELMUTTER (ersetzt La Llorona) ----------------
export const Nebelmutter: React.FC<{ x: number; y: number; s?: number; armsUp?: number; opacity?: number; lantern?: boolean }> = ({ x, y, s = 1, armsUp = 0, opacity = 0.92, lantern = true }) => {
  const f = useCurrentFrame();
  return <g opacity={opacity}>
    <Monster x={x} y={y} s={s} kind="wraith" hairColor="#d6dbe6" eyes="#9fd8ff" blood={false} armsUp={armsUp} mouth={0.2} headTilt={-6} />
    <g transform={G(x, y, s)}>
      {[-34, 34].map((ex, i) => <path key={i} d={`M${ex} ${-860} q${i ? 4 : -4} 60 ${i ? 2 : -2} 130`} stroke="#141418" strokeWidth={6} fill="none" transform="rotate(-6 0 -850)" />)}
      {lantern && <g transform={`translate(${250 + armsUp * 100},${-260 - armsUp * 420})`}><line x1={0} y1={-10} x2={0} y2={30} stroke="#333" strokeWidth={5} /><rect x={-26} y={30} width={52} height={64} rx={6} fill="#bfe6ff" stroke="#334" strokeWidth={6} /><circle cx={0} cy={62} r={110 + Math.sin(f / 5) * 10} fill="rgba(150,210,255,0.22)" /></g>}
      <ellipse cx={0} cy={-20} rx={300} ry={50} fill="rgba(200,215,240,0.35)" />
    </g>
  </g>;
};

// ---------------- FROSTMÄHER (ersetzt Grim Reaper) ----------------
export const Frostmaeher: React.FC<{ x: number; y: number; s?: number; raise?: number; tilt?: number }> = ({ x, y, s = 1, raise = 0, tilt = 0 }) => {
  const f = useCurrentFrame(); const I = "#2c4a78", L = "#6f9ad0";
  return <g transform={G(x, y, s, tilt)}>
    <g transform={`translate(240,${-560 - raise * 260}) rotate(${-12 + raise * 10})`}>
      <rect x={-12} y={-560} width={24} height={1100} fill="#9fd4f2" stroke="#26405f" strokeWidth={5} />
      <path d="M0 -560 Q-330 -620 -460 -380 Q-300 -520 0 -480Z" fill="#dff6ff" stroke="#26405f" strokeWidth={7} />
    </g>
    <path d="M-200 0 Q-230 -500 -110 -900 Q0 -1000 110 -900 Q230 -500 200 0 L150 -40 L100 10 L40 -40 L-20 10 L-80 -40 L-140 10Z" fill={I} stroke={INK} strokeWidth={9} />
    {[-1, 1].map((d) => <path key={d} d={`M${d * 30} -880 L${d * 120} -500 L${d * 60} -120`} stroke={L} strokeWidth={6} fill="none" opacity={0.6} />)}
    <path d="M120 -760 L230 -560" stroke={I} strokeWidth={70} strokeLinecap="round" />
    <g transform="translate(240,-560)">{[0, 1, 2, 3].map((k) => <line key={k} x1={0} y1={0} x2={-20 + k * 14} y2={50} stroke="#cfeeff" strokeWidth={10} strokeLinecap="round" />)}</g>
    <path d="M-120 -700 L-220 -420" stroke={I} strokeWidth={70} strokeLinecap="round" />
    <g transform="translate(0,-940)">
      <path d="M-150 120 Q-180 -150 0 -200 Q180 -150 150 120 Q0 80 -150 120Z" fill={I} stroke={INK} strokeWidth={9} />
      <ellipse cx={0} cy={10} rx={95} ry={115} fill="#05070c" />
      {[-1, 1].map((d) => <g key={d}><circle cx={d * 36} cy={-5} r={22} fill="rgba(255,255,255,0.18)" /><circle cx={d * 36} cy={-5} r={9 + Math.sin(f / 5) * 1.5} fill="#fff" /></g>)}
    </g>
  </g>;
};
export const Frost: React.FC<{ x: number; y: number; spread: number }> = ({ x, y, spread }) =>
  <g opacity={Math.min(1, spread * 1.5)}>{Array.from({ length: 26 }).map((_, i) => { const a = rnd(i) * Math.PI * 2, r = (80 + rnd(i + 3) * 380) * spread;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.25; return <g key={i} transform={`translate(${px},${py}) rotate(${a * 57})`} stroke="#eaf6ff" strokeWidth={4}><line x1={-18} y1={0} x2={18} y2={0} /><line x1={-9} y1={-10} x2={9} y2={10} /><line x1={-9} y1={10} x2={9} y2={-10} /></g>; })}
    <ellipse cx={x} cy={y} rx={420 * spread} ry={70 * spread} fill="rgba(230,245,255,0.25)" /></g>;

// ---------------- KNOCHENPFEIFER (ersetzt El Silbón) ----------------
export type KPP = { x: number; y: number; s?: number; mouth?: "line" | "whistle" | "grin" | "angry" | "open" | "bite"; armL?: number; armR?: number; noArmL?: boolean; sack?: boolean; hat?: boolean; eyes?: number; lean?: number; flip?: boolean };
export const Knochenpfeifer: React.FC<KPP> = ({ x, y, s = 1, mouth = "line", armL = 0, armR = 0, noArmL, sack = true, hat = true, eyes = 1, lean = 0, flip }) => {
  const f = useCurrentFrame(); const C = "#3b2c22", C2 = "#2a1f18", B = "#ece6d6", FACE = "#9aa39a";
  const arm = (d: number, lift: number) => { const ex = d * 175, ey = -560 - lift * 180, hx = d * (190 + lift * 60), hy = -360 - lift * 520;
    return <g><path d={`M${d * 115} -800 L${ex} ${ey}`} stroke={C} strokeWidth={54} strokeLinecap="round" /><path d={`M${d * 115} -800 L${ex} ${ey}`} stroke={C2} strokeWidth={8} strokeDasharray="10 30" />
      <line x1={ex} y1={ey} x2={hx} y2={hy} stroke={B} strokeWidth={16} strokeLinecap="round" /><line x1={ex + d * 12} y1={ey} x2={hx + d * 12} y2={hy} stroke={B} strokeWidth={10} strokeLinecap="round" />
      {[0, 1, 2, 3].map((k) => { const a = (lift > 0.5 ? -1 : 1); return <path key={k} d={`M${hx} ${hy} l${d * (-10 + k * 12)} ${a * 50} l${d * (-4 + k * 4)} ${a * 45}`} stroke={B} strokeWidth={8} fill="none" strokeLinecap="round" />; })}</g>; };
  return <g transform={G(x, y, s, lean, flip)}>
    {sack && <g transform="translate(-110,-720) rotate(-15)"><path d="M-120 0 Q-170 -260 -40 -330 L60 -330 Q170 -260 120 0 Q0 30 -120 0Z" fill="#9a6a3a" stroke={INK} strokeWidth={8} />
      {[-40, 10, 55].map((bx, i) => <g key={i} transform={`translate(${bx},-330) rotate(${-25 + i * 25})`}><rect x={-7} y={-70} width={14} height={70} fill={B} /><circle cx={-7} cy={-72} r={10} fill={B} /><circle cx={7} cy={-72} r={10} fill={B} /></g>)}</g>}
    {[-1, 1].map((d) => <g key={d}><path d={`M${d * 45} -420 L${d * 55} -10`} stroke="#2b2b28" strokeWidth={46} strokeLinecap="round" />
      <path d={`M${d * 55} -40 L${d * 55} 0 L${d * 110} 0`} stroke={B} strokeWidth={14} fill="none" strokeLinecap="round" /></g>)}
    <path d="M-120 -830 Q-160 -600 -170 -360 L-130 -390 L-110 -330 L-60 -380 L-20 -320 L30 -380 L70 -320 L120 -385 L170 -350 Q160 -600 120 -830Z" fill={C} stroke={INK} strokeWidth={8} />
    <rect x={-70} y={-700} width={46} height={46} fill="#4a3a2c" stroke={INK} strokeWidth={4} /><rect x={50} y={-520} width={40} height={40} fill="#4a3a2c" stroke={INK} strokeWidth={4} />
    <path d="M-150 -540 Q0 -515 150 -540" stroke="#b49a6a" strokeWidth={14} fill="none" /><path d="M-110 -820 L120 -560" stroke="#5a4636" strokeWidth={16} />
    {!noArmL && arm(-1, armL)}{noArmL && <path d="M-115 -800 L-150 -680" stroke={C} strokeWidth={54} strokeLinecap="round" />}{arm(1, armR)}
    <rect x={-18} y={-890} width={36} height={70} fill={FACE} />
    <g transform="translate(0,-990)">
      <path d="M-78 -90 Q0 -130 78 -90 Q95 40 55 120 Q0 160 -55 120 Q-95 40 -78 -90Z" fill={FACE} stroke={INK} strokeWidth={8} />
      <path d="M-62 30 Q-50 80 -40 100 M62 30 Q50 80 40 100" stroke="#6f786f" strokeWidth={10} fill="none" />
      {[-1, 1].map((d) => <g key={d}><ellipse cx={d * 34} cy={-20} rx={24} ry={20} fill="#1a1f1c" /><circle cx={d * 34} cy={-20} r={30 * eyes} fill="rgba(200,235,255,0.25)" /><circle cx={d * 34} cy={-20} r={10 * eyes} fill="#eaf8ff" /></g>)}
      {mouth === "angry" && <path d="M-65 -55 L-12 -38 M65 -55 L12 -38" stroke={INK} strokeWidth={9} />}
      {mouth === "line" && <line x1={-24} y1={80} x2={24} y2={80} stroke={INK} strokeWidth={7} strokeLinecap="round" />}
      {mouth === "angry" && <path d="M-26 88 Q0 72 26 88" stroke={INK} strokeWidth={7} fill="none" />}
      {mouth === "whistle" && <circle cx={0} cy={82} r={11} fill="#1a0d0d" stroke={INK} strokeWidth={5} />}
      {mouth === "open" && <ellipse cx={0} cy={86} rx={18} ry={24} fill="#1a0d0d" />}
      {(mouth === "grin" || mouth === "bite") && <g><path d="M-62 62 Q0 128 62 62 Q0 92 -62 62Z" fill="#1a0d0d" stroke={INK} strokeWidth={5} />{Array.from({ length: 9 }).map((_, i) => <polygon key={i} points={`${-52 + i * 13},${68 + Math.sin(i / 8 * Math.PI) * 14} ${-44 + i * 13},${68 + Math.sin(i / 8 * Math.PI) * 14} ${-48 + i * 13},${84 + Math.sin(i / 8 * Math.PI) * 14}`} fill="#efe8d6" />)}</g>}
      {hat && <g><ellipse cx={0} cy={-88} rx={210} ry={34} fill="#141414" stroke={INK} strokeWidth={6} /><path d="M-95 -92 Q-100 -210 0 -215 Q100 -210 95 -92Z" fill="#1c1c1c" stroke={INK} strokeWidth={6} /><path d="M-95 -120 Q0 -110 95 -120 L95 -100 Q0 -90 -95 -100Z" fill="#7a7a7a" /></g>}
    </g>
  </g>;
};
export const KPHat: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) =>
  <g transform={G(x, y, s, rot)}><ellipse cx={0} cy={0} rx={210} ry={34} fill="#141414" stroke={INK} strokeWidth={6} /><path d="M-95 -4 Q-100 -122 0 -127 Q100 -122 95 -4Z" fill="#1c1c1c" stroke={INK} strokeWidth={6} /><path d="M-95 -32 Q0 -22 95 -32 L95 -12 Q0 -2 -95 -12Z" fill="#7a7a7a" /></g>;
export const BoneArm: React.FC<{ x: number; y: number; s?: number; rot?: number; claw?: boolean }> = ({ x, y, s = 1, rot = 0, claw }) =>
  <g transform={G(x, y, s, rot)}><line x1={-160} y1={0} x2={120} y2={0} stroke="#ece6d6" strokeWidth={24} strokeLinecap="round" /><line x1={-160} y1={18} x2={120} y2={18} stroke="#ece6d6" strokeWidth={16} strokeLinecap="round" />
    <circle cx={-170} cy={8} r={26} fill="#ece6d6" />{[0, 1, 2, 3].map((k) => <path key={k} d={`M120 9 l${50} ${-40 + k * 26} l40 ${-10 + k * 8}`} stroke={claw ? "#3a3438" : "#ece6d6"} strokeWidth={10} fill="none" strokeLinecap="round" />)}</g>;
