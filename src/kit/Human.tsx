import React from "react";
import { useCurrentFrame } from "remotion";
import { P } from "./palette";
// Simple round-head cartoon human — exactly like the reference reels: big round head, white eyes with
// small pupils, tiny mouth, flat-colour clothes, no outlines. Deliberately cute so the monster feels worse.
export type HumanProps = {
  x: number; y: number; s?: number; facing?: "front" | "left" | "right";
  skin?: string; shirt?: string; pants?: string; skirt?: string; hat?: "beanie" | "sombrero" | "kasa" | "none"; hatColor?: string;
  hair?: "short" | "braids" | "bun" | "long" | "bald"; hairColor?: string; glasses?: boolean;
  face?: "calm" | "scared" | "terrified" | "sad" | "smile" | "angry"; pose?: "idle" | "walk" | "run" | "hide" | "point" | "reach" | "sit";
  hold?: React.ReactNode; // drawn at the right hand, so held items are IN the hand
  look?: number; // pupil offset -1..1
};
export const Human: React.FC<HumanProps> = (p) => {
  const f = useCurrentFrame();
  const { x, y, s = 1, facing = "front", skin = P.skinB, shirt = "#2f5fa8", pants = "#22304f", skirt, hat = "none", hatColor = "#e29a1f", hair = "short", hairColor = "#1b1210", glasses, face = "calm", pose = "idle", hold, look = 0 } = p;
  const side = facing !== "front"; const dir = facing === "left" ? -1 : 1;
  const sp = pose === "run" ? 0.55 : pose === "walk" ? 0.18 : 0; const ph = Math.sin(f * (pose === "run" ? 0.55 : 0.25));
  const bob = sp ? Math.abs(ph) * 10 * (pose === "run" ? 2 : 1) : Math.sin(f / 20) * 2;
  const legA = ph * 28 * (sp ? 1 : 0), shiver = face === "terrified" ? Math.sin(f * 2.3) * 2 : 0;
  const bw = side ? 84 : 120;
  const eyeX = side ? [18 * dir, 42 * dir] : [-26, 26];
  const eyeR = face === "terrified" || face === "scared" ? 17 : 13;
  const armL = pose === "hide" ? "M-50 -250 L-20 -330" : pose === "reach" ? `M-50 -250 L${-120} -320` : `M-50 -250 L${-62 - (sp ? ph * 20 : 0)} -150`;
  const armR = pose === "point" || pose === "reach" ? "M50 -250 L150 -300" : pose === "hide" ? "M50 -250 L20 -330" : `M50 -250 L${62 + (sp ? ph * 20 : 0)} -150`;
  const handR = pose === "point" || pose === "reach" ? [150, -300] : pose === "hide" ? [20, -330] : [62 + (sp ? ph * 20 : 0), -150];
  const handL = pose === "hide" ? [-20, -330] : pose === "reach" ? [-120, -320] : [-62 - (sp ? ph * 20 : 0), -150];
  return <g transform={`translate(${x + shiver},${y - bob}) scale(${s})`}>
    <ellipse cx={0} cy={bob} rx={80} ry={14} fill="rgba(0,0,0,0.3)" />
    {pose !== "sit" && <><rect x={-34 + legA * 0.3} y={-120} width={28} height={120} rx={12} fill={pants} transform={`rotate(${legA} -20 -120)`} />
      <rect x={6 - legA * 0.3} y={-120} width={28} height={120} rx={12} fill={pants} transform={`rotate(${-legA} 20 -120)`} /></>}
    <rect x={-bw / 2} y={-290} width={bw} height={180} rx={30} fill={shirt} />
    {skirt && <path d={`M${-bw / 2 - 10} -150 L${bw / 2 + 10} -150 L${bw / 2 + 40} -60 L${-bw / 2 - 40} -60Z`} fill={skirt} />}
    <path d={armL} stroke={shirt} strokeWidth={26} strokeLinecap="round" fill="none" /><circle cx={handL[0]} cy={handL[1]} r={15} fill={skin} />
    <path d={armR} stroke={shirt} strokeWidth={26} strokeLinecap="round" fill="none" /><circle cx={handR[0]} cy={handR[1]} r={15} fill={skin} />
    {hold && <g transform={`translate(${handR[0]},${handR[1]})`}>{hold}</g>}
    <g transform={`translate(0,-385)`}>
      {(hair === "long" || hair === "braids") && <rect x={-80} y={-20} width={160} height={hair === "long" ? 150 : 60} rx={40} fill={hairColor} />}
      {hair === "braids" && [-78, 78].map((bx) => <rect key={bx} x={bx - 12} y={20} width={24} height={150} rx={12} fill={hairColor} />)}
      <circle r={95} fill={skin} />
      {hair === "short" && <path d="M-95 -10 A95 95 0 0 1 95 -10 L80 -40 L-80 -40Z" fill={hairColor} />}
      {(hair === "long" || hair === "braids") && <path d="M-96 0 A96 96 0 0 1 96 0 Q40 -50 0 -30 Q-40 -50 -96 0Z" fill={hairColor} />}
      {hair === "bun" && <><path d="M-96 -5 A96 96 0 0 1 96 -5 Q0 -60 -96 -5Z" fill={hairColor} /><circle cx={0} cy={-100} r={40} fill={hairColor} /></>}
      {eyeX.map((ex, i) => <g key={i}><circle cx={ex} cy={-5} r={eyeR} fill="#fff" /><circle cx={ex + look * 5 + (side ? dir * 4 : 0)} cy={-3} r={face === "terrified" ? 4 : 6} fill={P.ink} /></g>)}
      {glasses && eyeX.map((ex, i) => <circle key={i} cx={ex} cy={-5} r={22} fill="none" stroke="#333" strokeWidth={4} />)}
      {face === "calm" && <line x1={-12 + (side ? dir * 30 : 0)} y1={40} x2={12 + (side ? dir * 30 : 0)} y2={40} stroke={P.ink} strokeWidth={5} strokeLinecap="round" />}
      {face === "smile" && <path d={`M${-16 + (side ? dir * 30 : 0)} 34 Q${side ? dir * 30 : 0} 50 ${16 + (side ? dir * 30 : 0)} 34`} stroke={P.ink} strokeWidth={5} fill="none" />}
      {face === "sad" && <path d={`M${-14 + (side ? dir * 30 : 0)} 46 Q${side ? dir * 30 : 0} 32 ${14 + (side ? dir * 30 : 0)} 46`} stroke={P.ink} strokeWidth={5} fill="none" />}
      {face === "angry" && <><line x1={-40} y1={-30} x2={-12} y2={-20} stroke={P.ink} strokeWidth={6} /><line x1={40} y1={-30} x2={12} y2={-20} stroke={P.ink} strokeWidth={6} /><line x1={-14} y1={42} x2={14} y2={42} stroke={P.ink} strokeWidth={6} /></>}
      {(face === "scared" || face === "terrified") && <ellipse cx={side ? dir * 30 : 0} cy={42} rx={face === "terrified" ? 16 : 11} ry={face === "terrified" ? 22 : 14} fill="#3a0d0d" />}
      {(face === "scared" || face === "terrified") && <path d="M70 -60 Q80 -40 70 -30 Q60 -40 70 -60Z" fill="#8fd0ff" />}
      {hat === "beanie" && <><path d="M-98 -20 A98 98 0 0 1 98 -20Z" fill={hatColor} /><rect x={-100} y={-34} width={200} height={26} rx={10} fill={hatColor} /><circle cx={0} cy={-110} r={20} fill={hatColor} /></>}
      {hat === "sombrero" && <><ellipse cx={0} cy={-60} rx={170} ry={30} fill={hatColor} /><path d="M-60 -60 Q0 -170 60 -60Z" fill={hatColor} /></>}
      {hat === "kasa" && <polygon points="-170,-40 0,-130 170,-40" fill={hatColor} />}
    </g>
  </g>;
};
// Small held-item helpers (place via Human.hold so they sit in the hand)
export const HeldShirt = () => <path d="M-30 -10 L30 -10 L40 40 L-40 40Z" fill="#f4f4f4" />;
export const HeldBag = () => <g><rect x={-28} y={-6} width={56} height={60} rx={10} fill="#c9a26b" /><line x1={-20} y1={0} x2={20} y2={0} stroke="#7a5a2a" strokeWidth={6} /></g>;
export const HeldCandle = () => <g><rect x={-10} y={-70} width={20} height={70} fill="#f2ead6" /><ellipse cx={0} cy={-84} rx={9} ry={18} fill="#ffcc55" /><circle cx={0} cy={-84} r={70} fill="rgba(255,200,110,0.2)" /></g>;
export const HeldLantern = () => <g><line x1={0} y1={0} x2={0} y2={30} stroke="#333" strokeWidth={4} /><rect x={-18} y={30} width={36} height={46} fill="#f5b54a" stroke="#333" strokeWidth={4} /><circle cx={0} cy={52} r={80} fill="rgba(255,190,90,0.18)" /></g>;
