import React from "react";
import { useCurrentFrame } from "remotion";
import { P } from "./palette";
import { rnd } from "./anim";
// Monsters are drawn with FAR more detail than the humans: skull faces, sunken sockets, pinpoint glowing
// pupils, stretched jaws full of teeth, bony jointed limbs, long hooked claws, blood, wet hair, fur strands.
// That contrast — cute people, horribly detailed monster — is the core look of the reference reels.
export type MonsterProps = {
  x: number; y: number; s?: number; kind?: "wraith" | "beast";
  skin?: string; fur?: boolean; horns?: "curl" | "straight" | "none"; tongue?: number; chains?: boolean; club?: boolean;
  mouth?: number; eyes?: string; armsUp?: number; drip?: boolean; blood?: boolean; hairColor?: string; opacity?: number; facing?: 1 | -1;
  hornColor?: string; tongueColor?: string; bells?: boolean; noArmR?: boolean; noArmL?: boolean; furC?: string; furC2?: string; ears?: boolean; collar?: boolean;
  headTilt?: number; // degrees — a wrong-angled head is instantly creepier
};

const Fur: React.FC<{ w: number; h: number; x: number; y: number; c: string; c2: string; seed?: number; n?: number }> = ({ w, h, x, y, c, c2, seed = 1, n = 90 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const px = x + rnd(i + seed) * w, py = y + rnd(i * 7 + seed) * h, l = 40 + rnd(i * 3) * 80, sw = Math.sin(f / 15 + i) * 6;
    return <path key={i} d={`M${px} ${py} q${sw} ${l / 2} ${sw * 1.5 - 6} ${l}`} stroke={i % 3 ? c : c2} strokeWidth={6} fill="none" strokeLinecap="round" />; })}</g>;
};

// Glowing eyes. style "slit" = beast (bloodshot sclera + slit pupil), "pin" = wraith (black socket + pinpoint light).
export const Eyes: React.FC<{ cx: number; cy: number; gap: number; r: number; color: string; slant?: number; style?: "slit" | "pin" }> = ({ cx, cy, gap, r, color, slant = 14, style = "slit" }) => {
  const f = useCurrentFrame(); const blink = f % 150 > 145 ? 0.12 : 1; const jitter = style === "pin" ? Math.sin(f * 1.7) * 1.5 : 0;
  return <g>{[-1, 1].map((d) => <g key={d} transform={`translate(${cx + d * gap},${cy}) rotate(${d * slant}) scale(1,${blink})`}>
    {style === "slit" ? <>
      <circle r={r * 1.9} fill={color} opacity={0.07} />
      <path d={`M${-r * 1.4} 0 Q0 ${-r * 1.1} ${r * 1.4} 0 Q0 ${r * 0.9} ${-r * 1.4} 0Z`} fill={color} />
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M${-r * 1.3} ${(k - 1.5) * 3} q${r * 0.4} ${(k - 1.5) * 4} ${r * 0.7} 0`} stroke="#b3060e" strokeWidth={2} fill="none" />)}
      <ellipse rx={r * 0.18} ry={r * 0.8} fill="#140000" />
      <path d={`M${-r * 1.6} ${-r * 0.55} L${r * 1.6} ${-r * 0.9}`} stroke="#1a0303" strokeWidth={r * 0.5} strokeLinecap="round" />
    </> : <>
      <ellipse rx={r * 1.5} ry={r * 1.9} fill="#03040a" />
      <circle cx={jitter} cy={r * 0.2} r={r * 0.6} fill={color} opacity={0.18} />
      <circle cx={jitter} cy={r * 0.2} r={r * 0.32} fill={color} />
    </>}
  </g>)}</g>;
};

// Jaw full of uneven teeth. open 0..1
export const Teeth: React.FC<{ cx: number; cy: number; w: number; open: number; n?: number; gum?: boolean }> = ({ cx, cy, w, open, n = 16, gum = true }) => {
  const h = 34 + open * 150;
  return <g>
    <path d={`M${cx - w / 2} ${cy} Q${cx} ${cy - 20} ${cx + w / 2} ${cy} Q${cx + w * 0.35} ${cy + h} ${cx} ${cy + h * 1.08} Q${cx - w * 0.35} ${cy + h} ${cx - w / 2} ${cy}Z`} fill="#2a0005" />
    <ellipse cx={cx} cy={cy + h * 0.65} rx={w * 0.22} ry={h * 0.25} fill="#5a0a12" />
    {gum && <path d={`M${cx - w / 2} ${cy} Q${cx} ${cy - 22} ${cx + w / 2} ${cy} L${cx + w / 2 - 6} ${cy + 14} Q${cx} ${cy - 4} ${cx - w / 2 + 6} ${cy + 14}Z`} fill="#a3202c" />}
    {Array.from({ length: n }).map((_, i) => { const t = i / (n - 1), tx = cx - w / 2 + 8 + t * (w - 16), ty = cy + 8 - Math.sin(t * Math.PI) * 10, big = i === 2 || i === n - 3;
      const L = (big ? 62 : 24) + rnd(i) * 16; return <polygon key={i} points={`${tx - (big ? 10 : 8)},${ty} ${tx + (big ? 10 : 8)},${ty} ${tx + rnd(i + 3) * 4},${ty + L}`} fill={big ? "#fff8e6" : "#efe4c8"} />; })}
    {Array.from({ length: n - 2 }).map((_, i) => { const t = (i + 1) / (n - 1), tx = cx - w / 2 + t * w, ty = cy + h * (0.95 - 0.1 * Math.abs(t - 0.5)), big = i === 1 || i === n - 4;
      const L = (big ? 56 : 22) + rnd(i + 9) * 14; return <polygon key={i} points={`${tx - 8},${ty} ${tx + 8},${ty} ${tx},${ty - L}`} fill="#e6dabd" />; })}
    {[-0.3, 0.1, 0.32].map((d, i) => <path key={i} d={`M${cx + d * w} ${cy + 6} q${(rnd(i) - 0.5) * 8} ${h * 0.5} 0 ${h * 0.9}`} stroke="rgba(230,220,220,0.5)" strokeWidth={3} fill="none" />)}
  </g>;
};

// Bony, jointed arm with long hooked claws. from shoulder (sx,sy) to hand (hx,hy) with an elbow kink.
const BonyArm: React.FC<{ sx: number; sy: number; hx: number; hy: number; d: number; color: string; claw: string; w?: number; wiggle: number }> = ({ sx, sy, hx, hy, d, color, claw, w = 18, wiggle }) => {
  const ex = (sx + hx) / 2 + d * 60, ey = (sy + hy) / 2 + 30;
  return <g>
    <path d={`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={ex} cy={ey} r={w * 0.85} fill={color} />
    {[0, 1, 2, 3, 4].map((k) => { const a = (-60 + k * 30 + wiggle * 8) * Math.PI / 180 * d, L1 = 55 + (k === 2 ? 25 : 0), L2 = 45;
      const j1x = hx + Math.cos(a + (d > 0 ? 0 : Math.PI)) * L1 * d * d, j1y = hy + Math.sin(a) * L1 * 0.6 + 40;
      return <g key={k}><path d={`M${hx} ${hy} L${j1x} ${j1y} q${d * 20} ${L2 * 0.6} ${d * 6} ${L2}`} stroke={color} strokeWidth={w * 0.42} fill="none" strokeLinecap="round" />
        <path d={`M${j1x + d * 6} ${j1y + L2} q${d * 4} 26 ${-d * 14} 40`} stroke={claw} strokeWidth={6} fill="none" strokeLinecap="round" /></g>; })}
  </g>;
};

const Wraith: React.FC<MonsterProps> = (p) => {
  const f = useCurrentFrame();
  const { mouth = 0.4, eyes = "#eaf6ff", armsUp = 0, drip = true, blood = true, hairColor = "#07080d", headTilt = -12 } = p;
  const breathe = Math.sin(f / 18) * 5; const twitch = (f % 47 < 3) ? 6 : 0;
  const skin = "#d4dbe6", shade = "#8e9bb4";
  return <g>
    {/* tattered, translucent dress */}
    <path d={`M-140 -640 Q-230 -300 -230 -40 ${Array.from({ length: 10 }).map((_, i) => `L${-230 + i * 51} ${-40 + (i % 2 ? 70 + rnd(i) * 60 : 0)}`).join(" ")} L230 -40 Q230 -300 140 -640Z`} fill="#e6ecf6" opacity={0.82} />
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${-150 + i * 42} -560 L${-185 + i * 52 + Math.sin(f / 12 + i) * 8} ${-40 + rnd(i) * 70}`} stroke="#9aa8c4" strokeWidth={7} opacity={0.6} />)}
    {blood && <path d="M-40 -560 q30 120 -10 260 q-20 60 20 140" stroke={P.blood} strokeWidth={16} fill="none" opacity={0.85} />}
    {drip && Array.from({ length: 10 }).map((_, i) => { const dy = (f * 5 + i * 31) % 140; return <ellipse key={i} cx={-200 + i * 44} cy={20 + dy} rx={5} ry={9} fill="#a8c4f5" opacity={1 - dy / 140} />; })}
    {/* ribs showing through the chest */}
    {[0, 1, 2, 3].map((k) => <path key={k} d={`M-70 ${-600 + k * 34} Q0 ${-585 + k * 34} 70 ${-600 + k * 34}`} stroke={shade} strokeWidth={6} fill="none" opacity={0.7} />)}
    <BonyArm d={-1} sx={-120} sy={-620} hx={-210 - armsUp * 150} hy={-300 - armsUp * 420} color={skin} claw="#2a2f3a" wiggle={Math.sin(f / 6)} />
    <BonyArm d={1} sx={120} sy={-620} hx={210 + armsUp * 150} hy={-300 - armsUp * 420} color={skin} claw="#2a2f3a" wiggle={Math.sin(f / 6 + 1)} />
    {/* long neck + tilted head */}
    <path d="M-26 -660 L-22 -720 L22 -720 L26 -660Z" fill={shade} />
    <g transform={`translate(0,${-850 + breathe * 0.3}) rotate(${headTilt + twitch})`}>
      <path d="M-120 -150 Q0 -210 120 -150 Q170 40 150 260 L-150 260 Q-170 40 -120 -150Z" fill={hairColor} />
      <path d="M-72 -110 Q-86 -20 -66 60 Q-40 145 0 158 Q40 145 66 60 Q86 -20 72 -110 Q0 -150 -72 -110Z" fill={skin} />
      <ellipse cx={-46} cy={52} rx={18} ry={34} fill={shade} opacity={0.7} /><ellipse cx={46} cy={52} rx={18} ry={34} fill={shade} opacity={0.7} />
      <path d="M-20 -100 L-8 -60 L-22 -30 M30 -95 L18 -70" stroke="#59657f" strokeWidth={3} fill="none" />
      <Eyes cx={0} cy={-18} gap={34} r={18} color={eyes} slant={-6} style="pin" />
      {blood && [-34, 34].map((ex, i) => <path key={i} d={`M${ex} 10 q${Math.sin(f / 7 + i) * 4} 50 ${i ? 4 : -4} ${70 + (f % 70)}`} stroke={P.blood} strokeWidth={7} fill="none" strokeLinecap="round" />)}
      <path d="M-6 20 L-12 42 L0 46 L12 42 L6 20" fill="#3a4258" />
      <g transform={`translate(0,${62})`}><Teeth cx={0} cy={0} w={74 + mouth * 20} open={mouth * 0.9} n={7} gum={false} /></g>
      {/* wet hair strands over the face */}
      {[-64, -50, 52, 66, -14].map((hx, i) => <path key={i} d={`M${hx} -120 q${Math.sin(f / 13 + i) * 14 + (i % 2 ? 12 : -12)} 110 ${hx > 0 ? -14 : 14} ${200 + rnd(i) * 160}`} stroke={hairColor} strokeWidth={i === 4 ? 4 : 7} fill="none" strokeLinecap="round" opacity={0.95} />)}
      {Array.from({ length: 12 }).map((_, i) => { const hx = -150 + i * 27; return <path key={i} d={`M${hx} 200 q${Math.sin(f / 14 + i) * 12} 120 ${Math.sin(f / 11 + i) * 14} ${150 + rnd(i) * 200}`} stroke={hairColor} strokeWidth={10} fill="none" strokeLinecap="round" />; })}
    </g>
  </g>;
};

const Beast: React.FC<MonsterProps> = (p) => {
  const f = useCurrentFrame();
  const { skin = P.demonSkin, fur = true, horns = "curl", tongue = 0, chains, club, mouth = 0.4, eyes = "#ffb21a", armsUp = 0, blood = true, headTilt = 0, hornColor = "#3b2a1e", tongueColor = "#c8182a", bells, noArmR, noArmL, furC = P.fur, furC2 = P.furHi, ears, collar } = p;
  const breathe = Math.sin(f / 16) * 6; const face = fur ? (p.skin ?? "#7d1f15") : skin; const dark = fur ? "#3a0d07" : P.demonDark;
  return <g>
    {[-1, 1].map((d) => <g key={d}><path d={`M${d * 70} -260 L${d * 95} -120 L${d * 60} 0`} stroke={fur ? furC : dark} strokeWidth={70} strokeLinejoin="round" fill="none" />
      <path d={`M${d * 40} 0 l${d * 30} 0 l${d * 10} 20 l${-d * 50} 0Z`} fill="#1a120c" /></g>)}
    <path d={`M-210 -820 Q-280 -400 -180 -230 L180 -230 Q280 -400 210 -820 Q0 -${930 + breathe} -210 -820Z`} fill={fur ? furC : skin} />
    {fur ? <Fur x={-240} y={-840} w={480} h={640} c={furC2} c2="#120c08" /> : <>
      {[0, 1, 2].map((k) => <path key={k} d={`M-120 ${-700 + k * 70} Q0 ${-670 + k * 70} 120 ${-700 + k * 70}`} stroke={dark} strokeWidth={8} fill="none" />)}
      <path d="M-200 -330 L200 -330 L170 -200 L-170 -200Z" fill="#c9a640" />{Array.from({ length: 8 }).map((_, i) => <line key={i} x1={-180 + i * 50} y1={-330} x2={-175 + i * 50} y2={-200} stroke="#8a6a20" strokeWidth={6} />)}</>}
    {blood && <><path d="M-60 -700 l90 120 M-40 -720 l90 120 M-20 -740 l90 120" stroke={P.bloodHi} strokeWidth={8} opacity={0.8} /></>}
    {chains && [0, 1].map((i) => <path key={i} d={`M${-210} ${-760 + i * 40} L210 ${-420 + i * 40}`} stroke="#9aa0aa" strokeWidth={11} strokeDasharray="24 10" />)}
    {!noArmL && <BonyArm d={-1} sx={-190} sy={-760} hx={-300 - armsUp * 40} hy={-380 - armsUp * 420} color={fur ? P.fur : skin} claw="#efe2c4" w={64} wiggle={Math.sin(f / 8)} />}
    {!noArmR && <BonyArm d={1} sx={190} sy={-760} hx={300 + armsUp * 40} hy={-380 - armsUp * 420} color={fur ? P.fur : skin} claw="#efe2c4" w={64} wiggle={Math.sin(f / 8 + 2)} />}
    {bells && <g><rect x={-215} y={-300} width={430} height={44} rx={10} fill="#3a2414" />{[-120, 0, 120].map((bx) => <g key={bx} transform={`translate(${bx},${-250 + Math.sin(f / 4 + bx) * 4})`}><path d="M-34 0 Q-30 -44 0 -48 Q30 -44 34 0 Z" fill="#e0b23a" stroke="#7a5a12" strokeWidth={5} /><circle cy={4} r={9} fill="#7a5a12" /></g>)}</g>}
    {club && <g transform="translate(-330,-420) rotate(-25)"><rect x={-24} y={-40} width={48} height={440} rx={22} fill="#2b2b2f" />{[0, 1, 2, 3, 4, 5].map((k) => <polygon key={k} points={`${k % 2 ? 22 : -22},${60 + k * 60} ${k % 2 ? 46 : -46},${70 + k * 60} ${k % 2 ? 22 : -22},${80 + k * 60}`} fill="#999" />)}
      {blood && <path d="M-20 300 q10 40 0 90" stroke={P.blood} strokeWidth={14} />}</g>}
    <g transform={`translate(0,${-940 + breathe * 0.5}) rotate(${headTilt})`}>
      {horns === "curl" && [-1, 1].map((d) => <g key={d}><path d={`M${d * 80} -100 Q${d * 250} -240 ${d * 170} -380 Q${d * 140} -430 ${d * 110} -400`} stroke={hornColor} strokeWidth={40} fill="none" strokeLinecap="round" />
        {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${d * (110 + k * 28)} ${-140 - k * 40} l${d * 30} ${-16}`} stroke="#1c120b" strokeWidth={5} />)}</g>)}
      {horns === "straight" && [-1, 1].map((d) => <polygon key={d} points={`${d * 50},-120 ${d * 100},-120 ${d * 85},-300`} fill="#efe7d0" />)}
      {ears && [-1, 1].map((d) => <polygon key={d} points={`${d * 70},-120 ${d * 170},-330 ${d * 160},-80`} fill={furC} stroke="#120c08" strokeWidth={8} />)}
      {fur && <Fur x={-200} y={-200} w={400} h={360} c={furC} c2="#120c08" seed={9} n={70} />}
      <path d="M-150 -110 Q-170 40 -110 150 Q0 220 110 150 Q170 40 150 -110 Q0 -190 -150 -110Z" fill={face} />
      {/* heavy brow, wrinkles, scar */}
      <path d="M-150 -60 Q-80 -110 -10 -40 Q0 -70 10 -40 Q80 -110 150 -60 L150 -30 Q80 -70 10 -10 L-10 -10 Q-80 -70 -150 -30Z" fill={dark} />
      {[0, 1, 2].map((k) => <path key={k} d={`M-50 ${-130 + k * 18} Q0 ${-145 + k * 18} 50 ${-130 + k * 18}`} stroke={dark} strokeWidth={5} fill="none" />)}
      <path d="M60 -120 L110 40" stroke="#f0b0a0" strokeWidth={6} opacity={0.6} />
      <Eyes cx={0} cy={-18} gap={64} r={24} color={eyes} slant={18} style="slit" />
      <path d="M-30 30 Q0 15 30 30 L22 60 Q0 50 -22 60Z" fill={dark} /><ellipse cx={-14} cy={52} rx={7} ry={11} fill="#120000" /><ellipse cx={14} cy={52} rx={7} ry={11} fill="#120000" />
      <Teeth cx={0} cy={92} w={240} open={mouth} />
      {collar && <g transform="translate(0,250)"><rect x={-150} y={-22} width={300} height={44} rx={20} fill="#222" />{Array.from({ length: 7 }).map((_, i) => <polygon key={i} points={`${-130 + i * 43},-20 ${-118 + i * 43},-60 ${-106 + i * 43},-20`} fill="#bbb" />)}</g>}
      {tongue > 0 && <path d={`M-10 ${120 + mouth * 60} q${Math.sin(f / 9) * 30} ${tongue * 200} ${Math.sin(f / 7) * 20} ${tongue * 440}`} stroke={tongueColor} strokeWidth={42} fill="none" strokeLinecap="round" />}
      {blood && <><path d={`M-70 ${110 + mouth * 30} q10 60 0 ${120 + (f % 40)}`} stroke={P.blood} strokeWidth={12} fill="none" strokeLinecap="round" /><path d={`M60 ${110 + mouth * 30} q-6 40 0 ${80 + (f % 50)}`} stroke={P.blood} strokeWidth={10} fill="none" strokeLinecap="round" /></>}
    </g>
  </g>;
};

export const Monster: React.FC<MonsterProps> = (p) => {
  const f = useCurrentFrame(); const { x, y, s = 1, kind = "beast", opacity = 1, facing = 1 } = p; const sway = Math.sin(f / 40) * 2;
  return <g transform={`translate(${x},${y}) scale(${s * facing},${s}) rotate(${sway})`} opacity={opacity}>{kind === "wraith" ? <Wraith {...p} /> : <Beast {...p} />}</g>;
};
// Extreme close-up face that fills the frame (piece-by-piece reveal: eyes → smile → whisper)
export const MonsterFaceECU: React.FC<{ kind?: "wraith" | "beast"; mouth?: number; tongue?: number; blood?: boolean; eyes?: string; headTilt?: number }> = ({ kind = "beast", ...rest }) =>
  <g transform={kind === "wraith" ? "translate(540,820) scale(3.3)" : "translate(540,1050) scale(2.8)"}>
    <Monster x={0} y={kind === "wraith" ? 850 : 940} kind={kind} {...rest} />
  </g>;
// Silhouette (for shadows behind curtains, doorways, treelines)
export const MonsterSilhouette: React.FC<{ x: number; y: number; s?: number; kind?: "wraith" | "beast"; color?: string; eyes?: boolean }> = ({ x, y, s = 1, kind = "beast", color = "rgba(40,5,5,0.9)", eyes }) =>
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {kind === "beast" ? <><path d="M-200 0 Q-240 -400 -180 -760 Q0 -860 180 -760 Q240 -400 200 0Z" fill={color} /><ellipse cx={0} cy={-930} rx={150} ry={170} fill={color} />
      {[-1, 1].map((d) => <path key={d} d={`M${d * 70} -1020 Q${d * 230} -1160 ${d * 160} -1290`} stroke={color} strokeWidth={34} fill="none" strokeLinecap="round" />)}
      {[-1, 1].map((d) => <path key={d} d={`M${d * 190} -760 Q${d * 320} -560 ${d * 300} -380 l${d * 30} 70 M${d * 300} -380 l${d * 5} 80 M${d * 300} -380 l${-d * 20} 75`} stroke={color} strokeWidth={30} fill="none" strokeLinecap="round" />)}</> :
      <><path d="M-170 0 Q-220 -400 -140 -660 L140 -660 Q220 -400 170 0Z" fill={color} /><g transform="translate(0,-850) rotate(-12)"><path d="M-120 -150 Q0 -210 120 -150 Q170 40 150 260 L-150 260 Q-170 40 -120 -150Z" fill={color} /></g>
      {[-1, 1].map((d) => <path key={d} d={`M${d * 120} -620 L${d * 230} -420 L${d * 260} -200 l${d * 40} 60 M${d * 260} -200 l${d * 10} 80`} stroke={color} strokeWidth={18} fill="none" strokeLinecap="round" />)}</>}
    {eyes && <Eyes cx={0} cy={kind === "beast" ? -958 : -868} gap={kind === "beast" ? 64 : 34} r={kind === "beast" ? 22 : 16} color={kind === "beast" ? P.eyeGlow : "#eaf6ff"} style={kind === "beast" ? "slit" : "pin"} />}
  </g>;
