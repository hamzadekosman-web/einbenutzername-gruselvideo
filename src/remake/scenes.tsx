import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { Stage } from "../kit/World";
import { Camera, CamKey } from "../kit/Camera";
import { Glitch, Vignette } from "../fx/Fx";
import { k, rnd } from "../kit/anim";
import { TITLE_FONT } from "../fonts";
import { HouseScene, StreetPerspective, RoofClose, Scroll, PhonePOV, Title, Rings, Notes, Counter, BigNumbers, WhiteFlash, RedVignette, Fence, Drain, Lights, LightString } from "./world";
import { KidGreen, KidYellow, BigKidFace, Santa, Sack, Russhorn, RussFace, Haengling, Eisgerippe, Kettenhund, HoundRun, Stimmendieb, MaskFace, FoxForm, Nachtauge, Brumm, Lamppost, Nebelmutter, Frostmaeher, Frost, Knochenpfeifer, KPHat, BoneArm, G } from "./chars";

export type SP = { d: number; L: { s: number; e: number }[] };
const at = (p: SP, i: number) => Math.round((p.L[i]?.s ?? 0) * 30);
const C = (keys: CamKey[], shake: { from: number; to: number; amp: number }[] = []) => (children: React.ReactNode) => <Camera keys={keys} shake={shake}><Stage>{children}</Stage></Camera>;
const cam = (f0: number, z0: number, x0: number, y0: number, f1: number, z1: number, x1: number, y1: number): CamKey[] => [{ f: f0, zoom: z0, x: x0, y: y0 }, { f: f1, zoom: z1, x: x1, y: y1 }];
const still = (z: number, x: number, y: number): CamKey[] => [{ f: 0, zoom: z, x, y }];
const GY = 1520; // Fußlinie Gehweg

// ---------- Hintergründe ----------
const BlueBokeh: React.FC = () => { const f = useCurrentFrame();
  return <g><rect x={-600} y={-600} width={2280} height={3120} fill="#071230" />{Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 40) * 1920} r={70 + rnd(i + 3) * 140} fill="#2a6ad9" opacity={0.12 + 0.08 * Math.sin(f / 15 + i)} />)}
    {Array.from({ length: 50 }).map((_, i) => <circle key={`s${i}`} cx={(rnd(i + 7) * 1080 + f * 0.6) % 1080} cy={(rnd(i + 70) * 1920 + f * 3) % 1920} r={3 + rnd(i) * 4} fill="#eef3ff" opacity={0.7} />)}</g>; };
const DarkBg: React.FC<{ tint?: string }> = ({ tint = "rgba(170,20,40,0.45)" }) => <g><rect x={-600} y={-600} width={2280} height={3120} fill="#0b0508" /><ellipse cx={540} cy={900} rx={800} ry={900} fill={tint} /></g>;

// ---------- Intro-Karten ----------
const PORTRAITS: Record<string, React.ReactNode> = {
  S1: <Nachtauge x={0} y={0} s={0.27} />, S2: <Brumm x={0} y={0} s={0.27} />, S3: <Nebelmutter x={0} y={0} s={0.25} />, S4: <Frostmaeher x={0} y={0} s={0.24} />, S5: <Knochenpfeifer x={0} y={0} s={0.24} />,
  N1: <Russhorn x={0} y={0} s={0.2} />, N2: <Haengling x={0} y={0} s={0.24} />, N3: <Eisgerippe x={0} y={0} s={0.24} upright />, N4: <Kettenhund x={0} y={0} s={0.2} />, N5: <Stimmendieb x={0} y={0} s={0.23} />,
};
const NAMES: Record<string, string> = { S1: "NACHTAUGE", S2: "BRUMM", S3: "NEBELMUTTER", S4: "FROSTMÄHER", S5: "KNOCHENPFEIFER", N1: "RUSSHORN", N2: "HÄNGLING", N3: "EISGERIPPE", N4: "KETTENHUND", N5: "STIMMENDIEB" };
const Card: React.FC<{ id: string; x: number; y: number; s?: number; hi?: string; rot?: number; op?: number }> = ({ id, x, y, s = 1, hi, rot = 0, op = 1 }) => {
  const blue = id[0] === "S";
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={op}>
    {hi && <rect x={-125} y={-185} width={250} height={370} rx={34} fill={hi} opacity={0.35} />}
    <path d="M-105 170 L-105 -100 Q-105 -165 0 -170 Q105 -165 105 -100 L105 170Z" fill={blue ? "#10265a" : "#4a0a12"} stroke={hi ?? (blue ? "#7fb8ff" : "#ff6a6a")} strokeWidth={8} />
    <defs><clipPath id={`cc${id}${Math.round(x)}${Math.round(y)}`}><path d="M-95 160 L-95 -100 Q-95 -155 0 -160 Q95 -155 95 -100 L95 160Z" /></clipPath></defs>
    <g clipPath={`url(#cc${id}${Math.round(x)}${Math.round(y)})`}><rect x={-100} y={-170} width={200} height={340} fill={blue ? "#1c3c80" : "#6a1420"} /><g transform="translate(0,150)">{PORTRAITS[id]}</g></g>
    <rect x={-100} y={120} width={200} height={46} fill="rgba(0,0,0,0.75)" /><text x={0} y={152} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={700} fontSize={id === "S5" ? 22 : 27} fill="#fff">{NAMES[id]}</text>
  </g>;
};
const Half: React.FC<{ top: boolean; big: string; small: string }> = ({ top, big, small }) => <g>
  <rect x={0} y={top ? 0 : 960} width={1080} height={960} fill={top ? "#0b1f55" : "#5a0812"} />
  <rect x={0} y={top ? 0 : 960} width={1080} height={960} fill={top ? "url(#gB)" : "url(#gR)"} />
  {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={0} y1={(top ? 0 : 960) + 60 + i * 110} x2={1080} y2={(top ? 0 : 960) + 60 + i * 110} stroke="rgba(255,255,255,0.05)" strokeWidth={3} />)}
  <text x={540} y={top ? 110 : 1080} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={500} fontSize={40} letterSpacing={8} fill="#ddd">{small}</text>
  <text x={540} y={top ? 230 : 1200} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={700} fontSize={130} fill={top ? "#7fc4ff" : "#ff4b55"} style={{ filter: `drop-shadow(0 0 18px ${top ? "#2a8aff" : "#ff1a2a"})` }}>{big}</text>
</g>;
const Grads = () => <defs><radialGradient id="gB" cx="0.5" cy="0.6" r="0.7"><stop offset="0" stopColor="rgba(60,140,255,0.45)" /><stop offset="1" stopColor="rgba(0,0,0,0)" /></radialGradient><radialGradient id="gR" cx="0.5" cy="0.6" r="0.7"><stop offset="0" stopColor="rgba(255,50,60,0.45)" /><stop offset="1" stopColor="rgba(0,0,0,0)" /></radialGradient></defs>;
const VS = () => <g><circle cx={540} cy={960} r={70} fill="#fff" stroke="#111" strokeWidth={8} /><text x={540} y={985} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={700} fontSize={64} fill="#111">VS</text></g>;
const Carousel: React.FC<{ ids: string[]; y: number; speed: number; color: string }> = ({ ids, y, speed, color }) => { const f = useCurrentFrame(); const W = 250, N = ids.length * 2;
  const off = speed * f; return <g style={{ filter: `blur(${Math.min(4, Math.abs(speed) / 12)}px)` }}>{Array.from({ length: N }).map((_, i) => { let x = ((i * W - off) % (N * W) + N * W) % (N * W) - W; const dc = Math.abs(x - 540) / 540; return <Card key={i} id={ids[i % ids.length]} x={x} y={y} s={1.05 - dc * 0.3} op={1 - dc * 0.5} />; })}
    <path d={`M415 ${y - 200} L385 ${y - 200} L385 ${y - 170} M665 ${y - 200} L695 ${y - 200} L695 ${y - 170} M415 ${y + 200} L385 ${y + 200} L385 ${y + 170} M665 ${y + 200} L695 ${y + 200} L695 ${y + 170}`} stroke={color} strokeWidth={10} fill="none" /></g>; };

const intro_wheels: React.FC<SP> = (p) => { const f = useCurrentFrame(); const sp = f < 55 ? 42 : f < 75 ? 42 - (f - 55) * 1.5 : 42;
  return C(still(1, 540, 960))(<><Grads /><Half top big="RETTER" small="DAS BLAUE RAD" /><Half top={false} big="ALBTRAUM" small="DAS ROTE RAD" />
    <Carousel ids={["S1", "S2", "S3", "S4", "S5"]} y={560} speed={sp} color="#7fc4ff" /><Carousel ids={["N1", "N2", "N3", "N4", "N5"]} y={1530} speed={-sp * 1.1} color="#ff6a6a" /><VS /></>); };
const cards_vortex: React.FC<SP> = (p) => { const f = useCurrentFrame(); const ids = ["S1", "N1", "S2", "N2", "S3", "N3", "S4", "N4", "S5", "N5"];
  return <Glitch from={0} to={10}><AbsoluteFill>{C(cam(0, 1, 540, 960, p.d, 1.25, 540, 960), [{ from: 0, to: 20, amp: 14 }])(<><Grads /><Half top big="RETTER" small="DAS BLAUE RAD" /><Half top={false} big="ALBTRAUM" small="DAS ROTE RAD" />
    <circle cx={540} cy={960} r={260 + Math.sin(f / 3) * 20} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={14} />
    {Array.from({ length: 22 }).map((_, i) => { const a = i * 0.57 + f * 0.13, r = 120 + (i * 37 + f * 8) % 760; return <Card key={i} id={ids[i % 10]} x={540 + Math.cos(a) * r} y={960 + Math.sin(a) * r} s={0.55 + rnd(i) * 0.3} rot={(a * 57) % 360} />; })}</>)}</AbsoluteFill></Glitch>; };
const cards_final: React.FC<SP> = (p) => { const f = useCurrentFrame(); const pulse = 1 + Math.sin(f / 5) * 0.03;
  return <>{C(cam(0, 1, 540, 960, p.d, 1.05, 540, 960))(<><Grads /><rect width={1080} height={960} fill="#0b1f55" /><rect y={960} width={1080} height={960} fill="#5a0812" />
    {[0, 1].map((r) => Array.from({ length: 6 }).map((_, i) => <Card key={`${r}${i}`} id={(r ? "N" : "S") + ((i % 5) + 1)} x={90 + i * 180} y={r ? 1700 : 160} s={0.55} op={0.25} />))}
    {["S1", "S2", "S5", "S4", "S3"].map((id, i) => <Card key={id} id={id} x={140 + i * 200} y={480} s={i === 2 ? 0.95 * pulse : 0.78} hi={i === 2 ? "#5cff7a" : undefined} />)}
    <text x={540} y={800} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={700} fontSize={110} fill="#7fc4ff" style={{ filter: "drop-shadow(0 0 16px #2a8aff)" }}>ALLE RETTER</text>
    <text x={540} y={1170} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={700} fontSize={110} fill="#ff4b55" style={{ filter: "drop-shadow(0 0 16px #ff1a2a)" }}>ALLE ALBTRÄUME</text>
    {["N2", "N3", "N1", "N5", "N4"].map((id, i) => <Card key={id} id={id} x={140 + i * 200} y={1440} s={i === 2 ? 0.95 * pulse : 0.78} hi={i === 2 ? "#ffb13a" : undefined} />)}<VS /></>)}
    <WhiteFlash at={p.d - 3} len={6} /></>; };
const phone: React.FC<SP> = (p) => <>{C(cam(0, 1, 540, 960, p.d, 1.08, 540, 920))(<PhonePOV />)}<WhiteFlash at={0} len={12} /></>;

// ---------- Haus-Szenen ----------
const Kids: React.FC<{ x?: number; face?: "calm" | "scared" | "terrified" | "smile" | "sad"; pose?: "idle" | "hide" | "walk" | "reach"; facing?: "front" | "left" | "right"; only?: "g" | "y" }> = ({ x = 230, face = "smile", pose = "idle", facing = "front", only }) => <g>
  {only !== "g" && <KidYellow x={x - 95} y={GY + 10} face={face} pose={pose} facing={facing} />}{only !== "y" && <KidGreen x={x} y={GY} face={face} pose={pose} facing={facing} />}</g>;
const house_multi: React.FC<SP> = (p) => C(cam(0, 1.0, 540, 1000, p.d, 1.75, 330, 1290))(<HouseScene mode="multi" reindeer={false}><Santa x={820} y={GY} s={0.75} /><Kids face="smile" /></HouseScene>);
const house_red: React.FC<SP> = (p) => { const f = useCurrentFrame(); const sw = Math.round(p.d * 0.55); const red = f >= sw;
  return <>{C(cam(0, 1.05, 540, 1050, p.d, 1.1, 540, 1080))(<HouseScene mode={red ? "red" : "multi"} reindeer={red}><Santa x={820} y={GY} s={0.75} /><Kids face={red ? "scared" : "smile"} /></HouseScene>)}{red && <RedVignette v={0.5} />}<WhiteFlash at={sw} len={4} color="#ff2030" /></>; };
const facade_tilt: React.FC<SP> = (p) => <>{C(cam(0, 1.9, 600, 1150, p.d, 1.9, 560, 520))(<HouseScene mode="red"><Santa x={880} y={GY} s={0.75} /></HouseScene>)}<RedVignette /><WhiteFlash at={p.d - 2} len={5} /></>;
const title_n1: React.FC<SP> = (p) => { const f = useCurrentFrame();
  return <>{C(cam(0, 1.25, 540, 960, 8, 1, 540, 960), [{ from: 0, to: 18, amp: 16 }])(<><DarkBg /><RussFace mouth={k(f, 0, 12, 0.3, 1)} tongue={1} /></>)}<RedVignette v={0.8} /><Title text="RUSSHORN" /><WhiteFlash at={0} len={7} /></>; };
const scroll_you: React.FC<SP> = (p) => { const f = useCurrentFrame(); const w = k(f, at(p, 1), at(p, 1) + 12, 0, 1);
  return <>{C(cam(0, 1, 540, 960, p.d, 1.08, 540, 900))(<Scroll unroll={k(f, 0, 30, 0.05, 1)} entries={[{ t: "DU", write: w }]} />)}<RedVignette /></>; };
const house_n1_roof: React.FC<SP> = (p) => <>{C(cam(0, 1.7, 600, 420, p.d, 1.15, 540, 1000))(<HouseScene mode="red"><Russhorn x={655} y={328} s={0.32} mouth={0.6} /><Santa x={860} y={GY} s={0.75} /></HouseScene>)}<RedVignette /></>;
const HangView: React.FC<{ frozen?: boolean; d: number; title?: boolean }> = ({ frozen, d, title }) => { const f = useCurrentFrame();
  return <>{C(cam(0, 1.7, 540, 1060, d, 1.85, 540, 1080))(<HouseScene mode="red"><Haengling x={545} y={650} s={0.62} rot={180} frozen={frozen} mouth={frozen ? 0.2 : 0.3 + Math.abs(Math.sin(f / 6)) * 0.5} /></HouseScene>)}
    {frozen && <AbsoluteFill style={{ background: "rgba(255,190,215,0.28)", mixBlendMode: "screen" }} />}<RedVignette />{title && <Title text="HÄNGLING" />}</>; };
const title_n2: React.FC<SP> = (p) => <HangView d={p.d} title />;
const n2_frozen: React.FC<SP> = (p) => <HangView d={p.d} frozen />;
const title_n3: React.FC<SP> = (p) => <>{C(cam(0, 1.4, 540, 1080, p.d, 1.5, 540, 1060))(<HouseScene mode="red"><Eisgerippe x={540} y={1450} s={0.62} upright /></HouseScene>)}<RedVignette /><Title text="EISGERIPPE" /></>;
const title_n4: React.FC<SP> = (p) => { const f = useCurrentFrame();
  return <>{C(cam(0, 1.8, 860, 1210, p.d, 1.9, 860, 1200))(<HouseScene mode="red" fence={false} lamp={false}><g transform={`translate(0,${k(f, 0, 10, 120, 0)})`}><Kettenhund x={880} y={1470} s={0.42} mouth={0.8} /></g><Fence x={700} y={1430} w={500} /><Lamppost x={720} y={1520} /></HouseScene>)}<RedVignette /><Title text="KETTENHUND" /></>; };
const kids_scared: React.FC<SP> = (p) => <>{C([{ f: 0, zoom: 2.4, x: 330, y: 1290 }, { f: Math.round(p.d * 0.5), zoom: 2.4, x: 330, y: 1290 }, { f: p.d, zoom: 2.4, x: 330, y: 1420 }])(<HouseScene mode="red"><Santa x={600} y={GY} s={0.75} /><Kids face="terrified" facing="left" /></HouseScene>)}<RedVignette /></>;
const empty_street: React.FC<SP> = (p) => <>{C(cam(0, 1, 540, 960, p.d, 1.12, 540, 960))(<StreetPerspective />)}<RedVignette v={0.4} /><WhiteFlash at={p.d - 2} len={5} /></>;
const title_n5: React.FC<SP> = (p) => { const f = useCurrentFrame();
  return <>{C(cam(0, 1.3, 540, 960, 8, 1.05, 540, 960), [{ from: 0, to: 14, amp: 12 }])(<><DarkBg /><g transform="translate(540,1000) scale(2.6)"><MaskFace open={k(f, 4, 16, 0, 0.9)} /></g></>)}<RedVignette v={0.8} /><Title text="STIMMENDIEB" /><WhiteFlash at={0} len={8} /></>; };
const hide_santa: React.FC<SP> = (p) => { const f = useCurrentFrame(); const x = k(f, 5, p.d * 0.7, 520, 700);
  return <>{C(cam(0, 1.6, 640, 1220, p.d, 1.95, 760, 1200))(<HouseScene mode="red"><Kids x={x} face="scared" pose={f < p.d * 0.7 ? "walk" : "hide"} /><Santa x={820} y={GY} s={0.75} /></HouseScene>)}<RedVignette /></>; };
const roof_eyes: React.FC<SP> = (p) => { const f = useCurrentFrame(); const eg = k(f, p.d * 0.25, p.d * 0.35, 0, 1);
  return <>{C(cam(0, 1, 540, 960, p.d, 1.5, 540, 760))(<><rect x={-600} y={-600} width={2280} height={3120} fill="#06070d" /><ellipse cx={200} cy={1300} rx={300} ry={900} fill="rgba(200,20,40,0.18)" /><ellipse cx={880} cy={1300} rx={300} ry={900} fill="rgba(200,20,40,0.15)" />
    <polyline points="-100,1500 540,900 1180,1500" fill="none" stroke="#cfd6ea" strokeWidth={10} /><polygon points="-100,1520 540,920 1180,1520 1180,2000 -100,2000" fill="#04050a" />
    <Nachtauge x={540} y={930} s={0.45} sil eyeGlow={eg} wings={0.3} /></>)}<WhiteFlash at={p.d - 2} len={5} /></>; };
const title_s1: React.FC<SP> = (p) => <>{C(cam(0, 1.3, 540, 900, 8, 1.05, 540, 900))(<><DarkBg tint="rgba(150,20,30,0.35)" /><Nachtauge x={540} y={2050} s={1.45} wings={0.6} /></>)}<Title text="NACHTAUGE" blue /></>;
const s1_flying: React.FC<SP> = (p) => { const f = useCurrentFrame();
  return <>{C(cam(0, 1.2, 600, 820, p.d, 1.15, 600, 980))(<HouseScene mode="red"><Nachtauge x={790 + Math.sin(f / 10) * 10} y={760} s={0.42} /><Santa x={200} y={GY} s={0.75} /></HouseScene>)}<RedVignette /></>; };
const chain_s1: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t1 = at(p, 0) + 10, t2 = at(p, 1); const yank = k(f, t1 + 10, t1 + 24, 0, 1); const inSack = f >= t2;
  const mx = interpolate(yank, [0, 1], [820, 560]), my = interpolate(yank, [0, 1], [450, 1050]);
  return <>{C(cam(0, 1.05, 540, 960, p.d, 1.15, 520, 1000), [{ from: t1 + 10, to: t1 + 30, amp: 14 }, { from: t2, to: t2 + 12, amp: 8 }])(<RoofClose>
    <Russhorn x={290} y={1120} s={0.42} armsUp={f > t1 ? 0.6 : 0.2} />
    {!inSack && <><Nachtauge x={mx + Math.sin(f / 9) * 8} y={my} s={0.32} /><line x1={420} y1={780} x2={interpolate(k(f, at(p, 0), t1, 0, 1), [0, 1], [420, mx])} y2={interpolate(k(f, at(p, 0), t1, 0, 1), [0, 1], [780, my - 120])} stroke="#9aa0aa" strokeWidth={12} strokeDasharray="22 10" />
      {f > t1 && f < t1 + 10 && <Rings x={mx} y={my - 120} color="#fff" r={120} n={2} speed={10} />}</>}
    <Sack x={560} y={1120} s={0.5} state={inSack ? "bulge" : "open"} wobble={inSack ? 1 : 0} />
    {inSack && f < t2 + 12 && <g opacity={1 - (f - t2) / 12}>{[0, 1, 2].map((i) => <circle key={i} cx={520 + i * 40} cy={1100 - (f - t2) * 3} r={30} fill="rgba(230,230,240,0.6)" />)}</g>}
  </RoofClose>)}<RedVignette /></>; };
const s2_lamppost: React.FC<SP> = (p) => { const f = useCurrentFrame(); const rip = k(f, p.d * 0.2, p.d * 0.45, 0, 1); const swing = f > p.d * 0.7 ? Math.sin((f - p.d * 0.7) / 4) * 40 : 0;
  return <>{C([{ f: 0, zoom: 1.5, x: 680, y: 1100 }, { f: Math.round(p.d * 0.3), zoom: 1.8, x: 680, y: 1380 }, { f: Math.round(p.d * 0.55), zoom: 1.4, x: 680, y: 1050 }], [{ from: Math.round(p.d * 0.25), to: Math.round(p.d * 0.45), amp: 10 }])(
    <HouseScene mode="red" lamp={false}><Santa x={140} y={GY} s={0.75} />
      {rip < 1 ? <><Lamppost x={820} y={GY - rip * 300} /><Brumm x={680} y={GY} s={0.55} armsUp={rip * 0.4} /></> : <Brumm x={680} y={GY} s={0.55} armsUp={1} hold={<g transform={`rotate(${swing - 90})`}><Lamppost x={330} y={0} s={0.95} rot={90} /></g>} />}
      {rip > 0 && rip < 1 && <g>{Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={780 + i * 22 + (f % 7)} cy={GY - 10 - rnd(i) * 60} r={30 + rnd(i) * 20} fill="rgba(230,230,240,0.7)" />)}</g>}
    </HouseScene>)}<RedVignette /><Title text="BRUMM" blue /></>; };
const catch_lamppost: React.FC<SP> = (p) => { const f = useCurrentFrame(); const hit = Math.round(p.d * 0.3); const lx = k(f, 0, hit, 700, 380);
  return <>{C([{ f: 0, zoom: 1.3, x: 540, y: 1100 }, { f: at(p, 1) - 2, zoom: 1.3, x: 540, y: 1100 }, { f: at(p, 1) + 8, zoom: 2.1, x: 540, y: 1300 }], [{ from: hit, to: hit + 14, amp: 18 }])(
    <HouseScene mode="red" lamp={false}><Santa x={560} y={GY - 20} s={0.7} /><Russhorn x={300} y={GY} s={0.5} armsUp={0.25} /><Brumm x={800} y={GY} s={0.52} armsUp={0.5} flip />
      <Lamppost x={lx} y={940} rot={-90} s={0.9} />{f >= hit && f < hit + 12 && <Rings x={380} y={940} color="#fff" r={160} n={2} speed={12} />}
    </HouseScene>)}<RedVignette /></>; };
const s2_sack: React.FC<SP> = (p) => { const f = useCurrentFrame(); const sink = k(f, 0, p.d * 0.8, 0, 1);
  return <>{C(still(1.05, 540, 1050))(<HouseScene mode="red"><Santa x={880} y={GY} s={0.75} /><Russhorn x={330} y={GY} s={0.5} armsUp={0.3} />
    <g opacity={1 - sink}>{[-1, 1].map((d) => <rect key={d} x={560 + d * 34 - 26} y={1080 + sink * 260} width={52} height={170} rx={24} fill="#e8eef6" stroke="#0d0d12" strokeWidth={6} />)}</g>
    <Sack x={580} y={GY} s={0.55} state={sink < 1 ? "open" : "bulge"} wobble={sink > 0.9 ? 1 : 0} /></HouseScene>)}<RedVignette /></>; };
const s3_drain: React.FC<SP> = (p) => { const f = useCurrentFrame(); const rise = k(f, at(p, 1) - 15, at(p, 1) + 10, 1, 0);
  return <>{C([{ f: 0, zoom: 3, x: 200, y: 1560 }, { f: at(p, 1) - 15, zoom: 3, x: 200, y: 1560 }, { f: at(p, 1) + 10, zoom: 1.6, x: 260, y: 1150 }])(<HouseScene mode="red" fence={false}>
    <Rings x={200} y={1608} color="#7fc4ff" r={260} n={3} speed={36} sy={0.35} />
    <defs><clipPath id="abovecurb"><rect x={-400} y={-400} width={1880} height={2015} /></clipPath></defs>
    <g clipPath="url(#abovecurb)"><g transform={`translate(0,${rise * 1000})`}><Nebelmutter x={200} y={1610} s={0.6} armsUp={1} /></g></g>
    <Drain x={200} y={1608} glow={1} /></HouseScene>)}<RedVignette />{f >= at(p, 1) && <Title text="NEBELMUTTER" blue />}</>; };
const s3_listen: React.FC<SP> = (p) => <>{C(cam(0, 1, 540, 960, p.d, 1.1, 540, 900))(<StreetPerspective><Nebelmutter x={540} y={1800} s={0.95} armsUp={0.15} /><Rings x={540} y={1800 - 850 * 0.95} color="#7fc4ff" r={200} n={2} speed={40} /></StreetPerspective>)}<RedVignette v={0.35} /></>;
const n5_close: React.FC<SP> = (p) => { const f = useCurrentFrame();
  return <>{C(cam(0, 1, 540, 960, p.d, 1.12, 540, 960))(<><rect x={-600} y={-600} width={2280} height={3120} fill="#05080a" />{Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 3) * 1920} r={80 + rnd(i) * 80} fill="#1f5a3a" opacity={0.15} />)}
    <g transform="translate(540,1050) scale(2.4)"><MaskFace open={0.15 + Math.abs(Math.sin(f / 10)) * 0.2} /></g></>)}<Vignette strength={0.8} /></>; };
const s3_away: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t = k(f, 0, p.d, 0, 1); const s = interpolate(t, [0, 1], [0.8, 0.1]);
  return <>{C(still(1, 540, 960))(<StreetPerspective><g opacity={1 - k(f, p.d * 0.75, p.d, 0, 1)}><Nebelmutter x={540} y={interpolate(t, [0, 1], [1750, 900])} s={s} lantern /><Rings x={540} y={interpolate(t, [0, 1], [1750, 900]) - 500 * s} color="#7fc4ff" r={600 * s} n={2} speed={30} /></g></StreetPerspective>)}<RedVignette v={0.35} /></>; };
const s4_rise: React.FC<SP> = (p) => { const f = useCurrentFrame(); const rise = k(f, p.d * 0.15, at(p, 1) + 6, 1, 0);
  return <>{C(cam(0, 1.3, 760, 1150, p.d, 1.45, 760, 1150))(<HouseScene mode="red"><Santa x={760} y={GY - 30} s={0.72} /><Frost x={720} y={GY + 30} spread={k(f, 0, p.d * 0.5, 0, 1)} />
    <defs><clipPath id="aboveg"><rect x={-400} y={-400} width={1880} height={GY + 440} /></clipPath></defs>
    <g clipPath="url(#aboveg)"><g transform={`translate(0,${rise * 900})`}><Frostmaeher x={620} y={GY + 40} s={0.58} raise={k(f, at(p, 1), at(p, 1) + 12, 0, 1)} /></g></g>
    <ellipse cx={620} cy={GY + 40} rx={260} ry={40} fill="rgba(10,10,20,0.6)" opacity={rise > 0 ? 1 : 0.5} /></HouseScene>)}<RedVignette />{f >= at(p, 1) && <Title text="FROSTMÄHER" blue />}</>; };
const scroll_write: React.FC<SP> = (p) => { const f = useCurrentFrame();
  return <>{C(cam(0, 1, 540, 960, p.d, 1.06, 540, 940))(<Scroll entries={[{ t: "DU" }, { t: "FROSTMÄHER", write: k(f, at(p, 0) + 10, at(p, 1) + 8, 0, 1) }]} />)}<RedVignette /></>; };
const s4_chained: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t2 = at(p, 1); const pull = k(f, t2 - 6, t2 + 14, 0, 1); const chainT = k(f, 0, 14, 0, 1);
  return <>{C(cam(0, 1.35, 560, 1150, p.d, 1.5, 480, 1250), [{ from: t2 - 4, to: t2 + 14, amp: 10 }])(<HouseScene mode="red"><Santa x={620} y={GY - 30} s={0.7} />
    <Sack x={180} y={GY} s={0.5} state={pull < 1 ? "open" : "bulge"} wobble={pull >= 1 ? 1 : 0} />
    <Russhorn x={380} y={GY} s={0.5} armsUp={0.5} />
    {pull < 1 && <g transform={`translate(${interpolate(pull, [0, 1], [0, -560])},${interpolate(pull, [0, 1], [0, -40])}) rotate(${-pull * 80} 780 ${GY})`} opacity={1 - pull * 0.6}><Frostmaeher x={780} y={GY} s={0.55} raise={0.3} /></g>}
    {pull < 1 && [0, 1].map((i) => <path key={i} d={`M460 ${1150 + i * 30} Q600 ${1000 + i * 40} ${interpolate(chainT, [0, 1], [460, 900 - pull * 560])} ${850 + i * 50}`} stroke="#9aa0aa" strokeWidth={11} strokeDasharray="22 10" fill="none" />)}
  </HouseScene>)}<RedVignette /></>; };
const scroll_cross: React.FC<SP> = (p) => { const f = useCurrentFrame(); const st = k(f, 2, p.d - 4, 0, 4);
  return <>{C(still(1.03, 540, 960))(<Scroll entries={[{ t: "DU" }, ...["FROSTMÄHER", "NACHTAUGE", "BRUMM", "NEBELMUTTER"].map((t, i) => ({ t, x: st > i }))]} strike={1} />)}<RedVignette /></>; };
const sack_pulse: React.FC<SP> = (p) => { const f = useCurrentFrame(); const pu = 0.5 + 0.5 * Math.sin(f / 4);
  return <>{C(cam(0, 1.9, 540, 1300, p.d, 2.1, 540, 1300))(<><DarkBg tint={`rgba(200,10,30,${0.25 + pu * 0.3})`} /><Sack x={540} y={1560} s={1.1} state="bulge" wobble={0.3} /></>)}<RedVignette v={0.7} /></>; };
const n1_approach: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t1 = at(p, 1), t2 = at(p, 2); const rx = k(f, 0, t1 - 4, 1050, 650);
  const keys: CamKey[] = [{ f: 0, zoom: 1.3, x: 560, y: 1150 }, { f: t1 - 4, zoom: 1.3, x: 560, y: 1150 }, { f: t1 + 4, zoom: 2.4, x: rx - 20, y: GY - 930 * 0.6 }, { f: t2 - 2, zoom: 2.4, x: rx - 20, y: GY - 930 * 0.6 }, { f: t2 + 10, zoom: 2.1, x: rx, y: GY - 300 }];
  return <>{C(keys, [{ from: t1, to: t1 + 10, amp: 8 }])(<HouseScene mode="red"><Kids x={300} face="terrified" pose="hide" facing="right" /><Santa x={400} y={GY} s={0.75} /><Russhorn x={rx} y={GY} s={0.6} armsUp={f > t1 - 10 ? 0.35 : 0.1} mouth={f >= t1 && f < t1 + 25 ? 0.9 : 0.5} tilt={-8} /></HouseScene>)}<RedVignette /></>; };
const street_notes: React.FC<SP> = (p) => { const f = useCurrentFrame();
  return <>{C(still(1.02, 540, 960))(<StreetPerspective>{f > at(p, 0) && <g opacity={0.8}><Notes x={520} y={830} s={0.4} color="#ffffff" /></g>}</StreetPerspective>)}<RedVignette v={0.35} /></>; };
const far_close: React.FC<SP> = (p) => { const f = useCurrentFrame(); const pop = k(f, at(p, 0) + 4, at(p, 0) + 10, 0, 1);
  return <>{C(cam(0, 1.6, 620, 1200, p.d, 1.7, 620, 1200))(<HouseScene mode="red"><Kids x={500} face="scared" pose="hide" /><Santa x={640} y={GY} s={0.75} />
    <g transform={`translate(${k(f, 0, p.d, 1200, 980)},${GY}) skewX(-30) scale(1.2,0.9)`} opacity={0.5}><Knochenpfeifer x={0} y={0} s={0.9} /></g></HouseScene>)}<RedVignette />
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}><div style={{ marginTop: 520, transform: `rotate(-6deg) scale(${pop})`, background: "#1a0306", border: "10px solid #e8232b", borderRadius: 14, padding: "10px 40px", fontFamily: TITLE_FONT, fontWeight: 700, fontSize: 120, color: "#fff" }}>
      <span style={{ color: "#ff4b55" }}>FERN</span> = NAH</div></AbsoluteFill></>; };
const KPBust: React.FC<{ d: number; mouth: "line" | "whistle" | "grin" | "angry"; eyes?: number; z0?: number; z1?: number; y0?: number; y1?: number; notes?: boolean }> = ({ d, mouth, eyes = 1, z0 = 1, z1 = 1.08, y0 = 700, y1 = 960, notes }) =>
  C(cam(0, z0, 540, y0, d, z1, 540, y1))(<><BlueBokeh /><Knochenpfeifer x={540} y={2600} s={2.0} mouth={mouth} eyes={eyes} />{notes && <Notes x={700} y={620} s={1.2} />}</>);
const title_s5: React.FC<SP> = (p) => <><KPBust d={p.d} mouth="line" y0={640} y1={900} /><Title text="KNOCHENPFEIFER" blue size={100} /><Counter n={5} /></>;
const s5_catch_n2: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t1 = at(p, 1); const fall = k(f, 2, t1, 0, 1); const stuff = k(f, t1 + 8, p.d - 6, 0, 1);
  return <>{C(cam(0, 1.35, 560, 1150, p.d, 1.45, 520, 1250), [{ from: t1, to: t1 + 8, amp: 8 }])(<HouseScene mode="red"><Santa x={800} y={GY} s={0.75} />
    <Knochenpfeifer x={400} y={GY} s={0.7} armR={f >= t1 - 4 && stuff < 0.6 ? 1 : 0} mouth="line" sack={false} />
    <Sack x={600} y={GY} s={0.5} state={stuff < 1 ? "bones" : "bulge"} wobble={stuff >= 1 ? 1 : 0} />
    {stuff < 1 && <g transform={`translate(${interpolate(stuff, [0, 1], [0, 140])},${interpolate(fall, [0, 1], [-1300, 0]) + stuff * 500}) scale(${1 - stuff * 0.6})`} opacity={1 - stuff}><Haengling x={530} y={260} s={0.42} rot={180} /></g>}
  </HouseScene>)}<RedVignette /><Counter n={5} /></>; };
const sack_four: React.FC<SP> = (p) => <>{C(cam(0, 2.2, 560, 1340, p.d, 2.3, 560, 1360))(<HouseScene mode="red"><Santa x={900} y={GY} s={0.75} /><Knochenpfeifer x={720} y={GY} s={0.7} sack={false} /><Sack x={540} y={GY} s={0.7} state="bones" wobble={0.4} /></HouseScene>)}<RedVignette /><Counter n={4} changedAt={0} /></>;
const n3_whistle: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t1 = at(p, 1) - 4;
  return <>{f < t1 ? C(cam(0, 1.6, 520, 1330, t1, 1.8, 560, 1340))(<HouseScene mode="red"><Santa x={600} y={GY - 40} s={0.72} /><Eisgerippe x={k(f, 0, t1, 300, 520)} y={1570} s={0.62} /></HouseScene>) :
    C(still(1.2, 540, 1150))(<HouseScene mode="red"><Santa x={820} y={GY - 30} s={0.72} /><Knochenpfeifer x={270} y={GY} s={0.7} mouth="whistle" /><Notes x={340} y={760} />
      <Rings x={330} y={830} color="#ffffff" r={600} n={3} speed={24} /><Eisgerippe x={620} y={1570} s={0.6} collapse={k(f, t1 + 8, t1 + 22, 0, 1)} crawl={false} /></HouseScene>)}
    <RedVignette /><Counter n={4} /><WhiteFlash at={p.d - 4} len={6} /></>; };
const s5_three: React.FC<SP> = (p) => <>{C(still(1.25, 560, 1180))(<HouseScene mode="red"><Santa x={640} y={GY - 40} s={0.7} /><Russhorn x={1020} y={GY} s={0.55} /><Knochenpfeifer x={330} y={GY} s={0.7} sack={false} /><Sack x={520} y={GY} s={0.55} state="bones" /><Notes x={420} y={700} s={0.6} n={1} /></HouseScene>)}<RedVignette /><Counter n={3} changedAt={0} /></>;
const n4_charge: React.FC<SP> = (p) => { const f = useCurrentFrame(); const cut = Math.round(at(p, 0) + (p.L[0].e - p.L[0].s) * 30 * 0.45); const jump = k(f, cut, cut + 18, 0, 1); const t2 = at(p, 1);
  return <>{f < cut ? C(still(1, 540, 960))(<StreetPerspective><HoundRun x={540} y={interpolate(k(f, 0, cut, 0, 1), [0, 1], [890, 1800])} s={interpolate(k(f, 0, cut, 0, 1), [0, 1], [0.08, 1.5])} /></StreetPerspective>) :
    C(still(1.35, 520, 1250), [{ from: cut + 16, to: cut + 26, amp: 10 }])(<HouseScene mode="red"><Santa x={700} y={GY - 40} s={0.7} /><Russhorn x={980} y={GY} s={0.55} />
      <Knochenpfeifer x={300} y={GY} s={0.7} armR={0.3} sack={false} /><Sack x={500} y={GY} s={0.6} state={jump < 1 ? "open" : "bulge"} wobble={jump >= 1 ? 1 : 0} />
      {jump < 1 && <g opacity={1 - k(jump, 0.8, 1, 0, 1)}><HoundRun x={interpolate(jump, [0, 1], [1100, 520])} y={interpolate(jump, [0, 0.5, 1], [GY, GY - 400, GY - 260])} s={interpolate(jump, [0, 1], [0.7, 0.2])} /></g>}
    </HouseScene>)}<RedVignette /><Counter n={f >= t2 ? 2 : 3} changedAt={t2} /></>; };
const n5_voice: React.FC<SP> = (p) => { const f = useCurrentFrame(); const cut = Math.round(p.d * 0.6);
  return <>{f < cut ? C(cam(0, 1.8, 560, 1380, cut, 1.8, 600, 1380))(<HouseScene mode="red"><Knochenpfeifer x={250} y={GY} s={0.7} sack={false} /><Sack x={420} y={GY} s={0.5} state="bones" /><FoxForm x={k(f, 0, cut, 520, 820)} y={GY + 30} s={0.75} /></HouseScene>) :
    C(cam(cut, 1, 540, 960, p.d, 1.1, 540, 960))(<><rect x={-600} y={-600} width={2280} height={3120} fill="#1a0820" />{Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 3) * 1920} r={90 + rnd(i) * 90} fill="#c04aa0" opacity={0.18} />)}
      <Rings x={540} y={1000} color="#ff7ad9" r={700} n={3} speed={30} /><g transform="translate(540,1050) scale(2.4)"><MaskFace open={Math.abs(Math.sin(f / 3)) * 0.5} /></g></>)}<RedVignette v={0.4} /><Counter n={2} /></>; };
const s5_angry: React.FC<SP> = (p) => <><KPBust d={p.d} mouth="angry" eyes={1.5} y0={700} y1={1150} z0={1.05} z1={1.1} /><Counter n={2} /></>;
const s5_bag_n5: React.FC<SP> = (p) => { const f = useCurrentFrame(); const st = k(f, 2, p.d - 8, 0, 1);
  return <>{C(still(1.15, 560, 1150))(<HouseScene mode="red"><Santa x={700} y={GY - 40} s={0.7} /><Russhorn x={980} y={GY} s={0.55} /><Knochenpfeifer x={280} y={GY} s={0.7} armR={0.6} sack={false} />
    <Sack x={480} y={GY} s={0.55} state={st < 1 ? "bones" : "bulge"} wobble={st > 0.95 ? 1 : 0} />{st < 1 && <g transform={`translate(${440 * (1 - 0) + 40},${GY - 420 + st * 300}) scale(${0.55 * (1 - st * 0.7)})`} opacity={1 - st}><MaskFace /></g>}</HouseScene>)}<RedVignette /><Counter n={1} changedAt={Math.round(p.d * 0.5)} /></>; };
const two_monsters: React.FC<SP> = (p) => <>{C(cam(0, 1.05, 540, 1080, p.d, 1.4, 540, 1320))(<HouseScene mode="red"><Santa x={560} y={GY - 50} s={0.65} /><Knochenpfeifer x={220} y={GY} s={0.72} sack={false} /><Sack x={380} y={GY} s={0.5} state="bulge" /><Sack x={680} y={GY} s={0.55} state="bulge" /><Russhorn x={860} y={GY} s={0.58} /></HouseScene>)}<RedVignette /><Counter n={1} /></>;
const s5_whistle: React.FC<SP> = (p) => <><KPBust d={p.d} mouth="whistle" y0={760} y1={900} notes /><Counter n={1} /></>;
const bells: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t2 = at(p, 1) - 3;
  return <>{f < t2 ? C([{ f: 0, zoom: 1, x: 540, y: 900 }, { f: Math.round(t2 * 0.35), zoom: 1, x: 540, y: 900 }, { f: Math.round(t2 * 0.6), zoom: 1.3, x: 540, y: 1700 }], [{ from: Math.round(t2 * 0.5), to: t2, amp: 6 }])(<><DarkBg /><Russhorn x={540} y={2200} s={1.5} mouth={0.7} /><Rings x={540} y={1800} color="#ffc93a" r={500} n={3} speed={20} /></>) :
    C(still(1.15, 560, 1150))(<HouseScene mode="red"><Santa x={880} y={GY} s={0.75} /><Knochenpfeifer x={260} y={GY} s={0.7} lean={-14} armL={0.85} armR={0.85} mouth="open" sack={false} /><Russhorn x={580} y={GY} s={0.58} /><Rings x={580} y={GY - 160} color="#ffc93a" r={500} n={3} speed={20} /></HouseScene>)}<RedVignette /><Counter n={1} /></>; };
const chain_neck: React.FC<SP> = (p) => { const f = useCurrentFrame(); const j = k(f, 4, 12, 0, 1);
  return <>{C(cam(0, 1.6, 520, 720, p.d, 1.7, 560, 760), [{ from: 8, to: 22, amp: 14 }])(<HouseScene mode="red"><Santa x={900} y={GY} s={0.75} /><Knochenpfeifer x={480} y={GY} s={0.9} lean={j * 14} sack={false} mouth="open" />
    {[0, 1, 2].map((i) => <path key={i} d={`M1200 ${700 + i * 30} Q900 ${640 + i * 20} ${interpolate(j, [0, 1], [1100, 520 + i * 6])} ${728 + i * 14}`} stroke="#9aa0aa" strokeWidth={12} strokeDasharray="22 10" fill="none" />)}</HouseScene>)}<RedVignette /><Counter n={1} /></>; };
const drag_santa: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t = k(f, 4, p.d - 10, 0, 1); const kx = interpolate(t, [0, 1], [980, 380]); const df = k(-kx, -760, -560, 0, 1);
  return <>{C(cam(0, 1.15, 560, 1180, p.d, 1.25, 520, 1220), [{ from: 0, to: p.d, amp: 5 }])(<HouseScene mode="red">
    <Russhorn x={k(f, 0, p.d, 220, 170)} y={GY} s={0.55} armsUp={0.3} />
    {[0, 1].map((i) => <path key={i} d={`M300 ${1080 + i * 20} L${kx - 40} ${1490 + i * 10}`} stroke="#9aa0aa" strokeWidth={10} strokeDasharray="22 10" />)}
    <Santa x={660} y={GY} s={0.75} deflate={df >= 0.99 ? 1 : df} wave={false} />
    <g transform={`rotate(-82 ${kx} ${GY + 10})`}><Knochenpfeifer x={kx} y={GY + 10} s={0.62} hat={false} sack={false} eyes={0.4} /></g>
    <KPHat x={940} y={GY + 20} s={0.45} rot={8} />
    {df > 0.1 && df < 0.99 && Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={660 + (rnd(i) - 0.5) * 300} cy={1100 + rnd(i + 2) * 300} r={40 + rnd(i) * 30} fill="rgba(240,240,250,0.5)" />)}
  </HouseScene>)}<RedVignette /><Counter n={1} /></>; };
const kids_exposed: React.FC<SP> = (p) => <>{C(cam(0, 2.0, 330, 1280, p.d, 2.0, 340, 1400))(<HouseScene mode="red"><Kids x={360} face="terrified" /><Santa x={560} y={GY + 40} s={0.75} deflate={1} /></HouseScene>)}<RedVignette /><Counter n={1} /></>;
const sack_rip: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t2 = at(p, 1) - 2; const rip = Math.round(t2 * 0.45);
  return <>{f < t2 ? C(cam(0, 1.5, 540, 1150, t2, 1.6, 540, 1100))(<HouseScene mode="red"><Russhorn x={540} y={GY} s={0.6} armsUp={0.9} /><Sack x={540} y={900} s={0.55} state={f < rip ? "closed" : "torn"} wobble={0.6} />
      {f >= rip && Array.from({ length: 6 }).map((_, i) => <rect key={i} x={540 + (rnd(i) - 0.5) * 200 + (f - rip) * (rnd(i + 1) - 0.5) * 20} y={800 - (f - rip) * 6 * rnd(i + 3)} width={40} height={24} fill="#9a6a3a" transform={`rotate(${(f - rip) * 20 + i * 40} 540 800)`} />)}</HouseScene>) :
    C(cam(t2, 1, 540, 960, p.d, 1.05, 540, 960))(<HouseScene mode="red" bones={k(f, t2, p.d, 0.1, 1)}><Santa x={820} y={GY + 40} s={0.75} deflate={1} /></HouseScene>)}
    <WhiteFlash at={rip} len={6} /><RedVignette /><Counter n={1} /></>; };
const s5_down: React.FC<SP> = (p) => <>{C(cam(0, 2.4, 620, 1440, p.d, 2.4, 480, 1440))(<HouseScene mode="red"><g transform={`rotate(-88 700 ${GY + 30})`}><Knochenpfeifer x={700} y={GY + 30} s={0.72} hat={false} sack={false} eyes={0.15} /></g>
  <path d={`M690 ${GY - 30} q20 -14 40 0`} stroke="#9aa0aa" strokeWidth={10} strokeDasharray="14 6" fill="none" /><KPHat x={340} y={GY + 40} s={0.5} rot={175} /></HouseScene>)}<RedVignette /><Counter n={1} /></>;
const stuff_s5: React.FC<SP> = (p) => { const f = useCurrentFrame(); const sink = k(f, 2, p.d - 8, 0, 1);
  return <>{C(still(1.4, 520, 1220))(<HouseScene mode="red"><Russhorn x={330} y={GY} s={0.55} armsUp={0.4} /><Santa x={900} y={GY + 40} s={0.75} deflate={1} />
    {sink < 1 && <g transform={`translate(0,${sink * 300})`} opacity={1 - k(sink, 0.8, 1, 0, 1)}><g transform={`rotate(180 600 ${GY - 600})`}><Knochenpfeifer x={600} y={GY - 600 - 280} s={0.5} hat={false} sack={false} /></g></g>}
    <Sack x={600} y={GY} s={0.75} state={sink < 1 ? "open" : "bulge"} wobble={sink >= 1 ? 1 : 0} /></HouseScene>)}<RedVignette /><Counter n={1} /></>; };
const reach_brother: React.FC<SP> = (p) => { const f = useCurrentFrame(); const r = k(f, 0, p.d, 0, 1);
  return <>{C(cam(0, 2.0, 480, 1300, p.d, 2.3, 520, 1320))(<HouseScene mode="red"><KidYellow x={460} y={GY} s={0.75} face="terrified" pose="reach" />
    <g transform={`translate(${interpolate(r, [0, 1], [1050, 760])},${1180}) rotate(${180})`}><BoneArm x={0} y={0} s={1.2} claw /><rect x={-560} y={-30} width={400} height={90} rx={40} fill="#1f1c1f" /></g></HouseScene>)}<RedVignette /><Counter n={1} /></>; };
const whistle_sack: React.FC<SP> = (p) => { const f = useCurrentFrame();
  return <>{C(cam(0, 1.35, 520, 1180, p.d, 1.5, 560, 1260))(<HouseScene mode="red"><Santa x={940} y={GY + 40} s={0.75} deflate={1} /><Russhorn x={350} y={GY} s={0.55} armsUp={0.15} tilt={14} />
    <Sack x={640} y={GY} s={0.75} state="bulge" wobble={f > at(p, 1) ? 0.6 : 0.2} />{f > at(p, 0) + 6 && <Notes x={600} y={1150} color="#bfe4ff" />}</HouseScene>)}<RedVignette /><Counter n={1} /></>; };
const bony_hand: React.FC<SP> = (p) => { const f = useCurrentFrame(); const out = k(f, 6, p.d * 0.4, 0, 1); const tear = Math.round(p.d * 0.55); const fly = k(f, tear, p.d, 0, 1);
  return <>{C(cam(0, 1.9, 520, 1280, p.d, 1.9, 520, 1280), [{ from: 6, to: 16, amp: 8 }, { from: tear, to: tear + 10, amp: 10 }])(<HouseScene mode="red"><Russhorn x={380} y={GY} s={0.6} bells={f < tear} armsUp={0.15} />
    <Sack x={660} y={GY} s={0.75} state="torn" wobble={0.5} />
    <g transform={`translate(${interpolate(out, [0, 1], [620, 560])},${interpolate(out, [0, 1], [1380, 1340])}) rotate(${-150})`}><BoneArm x={interpolate(out, [0, 1], [-200, 0])} y={0} s={0.9} /></g>
    {f >= tear && [0, 1, 2].map((i) => <g key={i} transform={`translate(${380 + (i - 1) * 66 + fly * (200 + i * 80)},${GY - 140 - fly * (220 - i * 60)}) rotate(${fly * 300 * (i + 1)})`}><path d="M-22 0 Q-20 -30 0 -32 Q20 -30 22 0Z" fill="#e0b23a" stroke="#7a5a12" strokeWidth={4} /></g>)}
    {f < 16 && f > 5 && Array.from({ length: 5 }).map((_, i) => <circle key={i} cx={620 + (rnd(i) - 0.5) * 100} cy={1340 - rnd(i + 1) * 60} r={26} fill="rgba(230,230,240,0.6)" />)}</HouseScene>)}<RedVignette /><Counter n={1} /></>; };
const bells_fall: React.FC<SP> = (p) => { const f = useCurrentFrame();
  return <>{C(still(1, 540, 960))(<><rect x={-600} y={-600} width={2280} height={3120} fill="#0e0a14" /><rect x={-400} y={-400} width={1880} height={700} fill="#8c8aa8" /><rect x={-400} y={290} width={1880} height={20} fill="#6d7290" /><KPHat x={720} y={280} s={0.5} rot={175} />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${300 + i * 240},${700 + i * 90 + f * 9}) rotate(${f * (3 + i) + i * 40}) scale(2.6)`}><path d="M-34 0 Q-30 -44 0 -48 Q30 -44 34 0Z" fill="#e0b23a" stroke="#7a5a12" strokeWidth={5} /><circle cy={6} r={9} fill="#7a5a12" /></g>)}</>)}<Vignette strength={0.7} /><Counter n={1} /></>; };
const fight_roof: React.FC<SP> = (p) => { const f = useCurrentFrame(); const up = k(f, 0, p.d, 0, 1); const y = interpolate(up, [0, 1], [GY, 360]);
  return <>{C(cam(0, 1.05, 540, 1150, p.d, 1.3, 600, 600))(<HouseScene mode="red"><Santa x={860} y={GY + 40} s={0.75} deflate={1} />
    <Russhorn x={560 + Math.sin(f / 3) * 10} y={y} s={0.32} armsUp={0.6} noArmR={false} /><Knochenpfeifer x={640 - Math.sin(f / 3) * 10} y={y + 10} s={0.36} hat={false} armL={0.8} armR={0.9} sack={false} mouth="open" /></HouseScene>)}
    <WhiteFlash at={Math.round(p.d * 0.35)} len={6} /><RedVignette /><Counter n={1} /></>; };
const thrown_climb: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t2 = at(p, 1) - 3;
  if (f < t2) { const t = k(f, 4, t2 - 4, 0, 1);
    return <>{C(still(1.0, 540, 960), [{ from: t2 - 6, to: t2, amp: 14 }])(<HouseScene mode="red" moon><Russhorn x={660} y={330} s={0.3} armsUp={0.8} /><Santa x={860} y={GY + 40} s={0.75} deflate={1} />
      <g transform={`translate(${interpolate(t, [0, 1], [720, 980])},${interpolate(t, [0, 0.3, 1], [330, 200, GY])}) rotate(${t * 400})`}><Knochenpfeifer x={0} y={300 * 0.32} s={0.32} hat={false} sack={false} /></g></HouseScene>)}<RedVignette /><Counter n={1} /></>; }
  const c = k(f, t2, p.d, 0, 1);
  return <>{C(cam(t2, 1.2, 420, 1100, p.d, 1.25, 420, 800))(<HouseScene mode="red" moon><Russhorn x={640} y={330} s={0.3} /><Santa x={860} y={GY + 40} s={0.75} deflate={1} />
    <Knochenpfeifer x={320} y={interpolate(c, [0, 1], [GY, 700])} s={0.42} hat={false} sack={false} armL={Math.abs(Math.sin(f / 4))} armR={1 - Math.abs(Math.sin(f / 4))} /></HouseScene>)}<RedVignette /><Counter n={1} /></>; };
const RoofFight: React.FC<{ armless?: boolean; bite?: number; drop?: number; dots?: number }> = ({ armless, bite = 0, drop = 0, dots = 0 }) => { const f = useCurrentFrame();
  return <RoofClose><g transform={`translate(0,${drop * 500}) rotate(${drop * -30} 520 1150)`}><Russhorn x={520} y={1150} s={0.55} noArmR={armless} mouth={bite > 0 ? 1 : 0.5} armsUp={0.2} />
    {Array.from({ length: Math.floor(dots * 14) }).map((_, i) => <circle key={i} cx={460 + (i % 4) * 40} cy={700 + Math.floor(i / 4) * 40} r={9} fill="#9fd8ff" opacity={0.8 + 0.2 * Math.sin(f / 3 + i)} />)}</g>
    <Knochenpfeifer x={720 - bite * 60} y={1150} s={0.6} hat={false} sack={false} armL={0.35} armR={0.35} mouth={bite > 0 ? "bite" : "whistle"} lean={-bite * 18} /></RoofClose>; };
const count_bones: React.FC<SP> = (p) => { const f = useCurrentFrame(); const len = at(p, 1) + 6;
  return <>{C(cam(0, 1.05, 560, 1000, p.d, 1.15, 580, 960))(<RoofFight dots={k(f, 0, len, 0, 1)} />)}<BigNumbers seq={[14, 36, 58, 90]} len={len} /><RedVignette /><Counter n={1} /></>; };
const bite_arm: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t2 = at(p, 1) - 2;
  return <>{f < t2 ? C(still(1.2, 600, 900), [{ from: 4, to: 18, amp: 16 }])(<RoofFight bite={1} armless={f > t2 * 0.55} dots={1} />) :
    C(cam(t2, 2.4, 560, 1480, p.d, 2.5, 600, 1490))(<HouseScene mode="red"><Santa x={380} y={GY + 50} s={0.75} deflate={1} /><BoneArm x={640} y={GY + 20} s={0.8} rot={-8} claw /></HouseScene>)}
    {f < t2 && <BigNumbers seq={[90]} len={999} />}<RedVignette /><Counter n={1} /></>; };
const count_206: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t3 = at(p, 2); const len = t3 + 10;
  return <>{C(cam(0, 1.05, 560, 1000, p.d, 1.12, 560, 1000))(<RoofFight armless dots={k(f, 0, len, 0, 1)} drop={k(f, t3 + 14, p.d, 0, 1)} />)}<BigNumbers seq={[26, 77, 129, 206]} len={len} /><RedVignette /><Counter n={1} /></>; };
const fold_horns: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t2 = at(p, 1); const h = k(f, t2 - 4, t2 + 14, 0, 1);
  return <>{C(cam(0, 1.3, 520, 1200, p.d, 1.5, 560, 1300), [{ from: t2 + 12, to: t2 + 20, amp: 6 }])(<HouseScene mode="red"><Santa x={940} y={GY + 40} s={0.75} deflate={1} /><Knochenpfeifer x={330} y={GY} s={0.7} noArmL armR={0.5} lean={8} hat={false} sack={false} mouth="open" />
    {h < 1 && <g transform={`translate(0,${h * 160})`}>{[-1, 1].map((d) => <path key={d} d={`M${600 + d * 40} 1180 Q${600 + d * 150} 1080 ${600 + d * 110} 980`} stroke="#1d1d22" strokeWidth={30} fill="none" strokeLinecap="round" />)}</g>}
    <Sack x={600} y={GY} s={0.78} state={h < 1 ? "open" : "bulge"} wobble={h >= 1 ? 0.6 : 0.3} />
    {h >= 1 && f < t2 + 28 && Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={600 + (rnd(i) - 0.5) * 300} cy={GY - rnd(i + 3) * 80} r={30} fill="rgba(230,230,240,0.6)" />)}</HouseScene>)}<RedVignette /><Counter n={0} changedAt={Math.round(p.d * 0.1)} /></>; };
const survived: React.FC<SP> = (p) => <>{C(cam(0, 1.6, 480, 1250, p.d, 1.7, 480, 1250))(<HouseScene mode="white" moon><Santa x={860} y={GY + 40} s={0.75} deflate={1} /><KidYellow x={420} y={GY + 10} s={0.55} face="calm" pose="point" /><KidGreen x={520} y={GY} s={0.66} face="calm" /></HouseScene>)}<Title text="DU HAST ÜBERLEBT" blue size={105} y={380} /></>;
const pickup: React.FC<SP> = (p) => { const f = useCurrentFrame(); const a = k(f, p.d * 0.25, p.d * 0.45, 0, 1); const l = k(f, at(p, 1), at(p, 1) + 14, 0, 1);
  return <>{C(cam(0, 1.3, 560, 1200, p.d, 1.35, 560, 1220))(<HouseScene mode="white" moon><Santa x={180} y={GY + 40} s={0.75} deflate={1} /><Sack x={820} y={GY} s={0.6} state="bulge" />
    <Knochenpfeifer x={600} y={GY} s={0.72} noArmL lean={interpolate(Math.max(a * (1 - a) * 4, l * (1 - l) * 4), [0, 1], [0, 22])} armR={0.1} hat={false} sack={false} />
    <BoneArm x={interpolate(a, [0, 1], [430, 520])} y={interpolate(a, [0, 1], [GY + 30, GY - 360])} s={0.55} rot={a * -70} />
    <g transform={`translate(${interpolate(l, [0, 1], [380, 700])},${interpolate(l, [0, 1], [GY + 40, GY - 380])}) rotate(${l * 20})`}><rect x={-60} y={-18} width={120} height={36} rx={14} fill="#e2d2a6" stroke="#6a5a32" strokeWidth={5} /></g>
  </HouseScene>)}</>; };
const scroll_read: React.FC<SP> = (p) => <>{C(cam(0, 1, 540, 960, p.d, 1.3, 540, 700))(<Scroll holder="bone" entries={[{ t: "DU" }, ...["FROSTMÄHER", "NACHTAUGE", "BRUMM", "NEBELMUTTER"].map((t) => ({ t, x: true }))]} />)}<RedVignette /></>;
const grin: React.FC<SP> = (p) => <KPBust d={p.d} mouth="grin" eyes={1.5} y0={640} y1={600} z0={1.05} z1={1.25} />;
const fold_leave: React.FC<SP> = (p) => { const f = useCurrentFrame(); const w = k(f, p.d * 0.45, p.d, 0, 1);
  return <>{C(still(1.25, 600, 1200))(<HouseScene mode="white" moon><Santa x={200} y={GY + 40} s={0.75} deflate={1} /><g transform={`translate(${w * 600},0)`}><Knochenpfeifer x={560} y={GY} s={0.72} armR={f < p.d * 0.45 ? 0.4 : 0} noArmL={false} /><Notes x={600} y={720} s={0.6} n={1} /></g></HouseScene>)}</>; };
const brother_whisper: React.FC<SP> = (p) => { const f = useCurrentFrame(); const t2 = at(p, 1);
  return <>{C(cam(0, 1.05, 540, 980, p.d, 1.12, 540, 1000))(<><HouseScene mode="white" moon /><g transform={`translate(540,${1180 + Math.sin(f / 12) * 4}) scale(0.82)`}><BigKidFace hat="#d9a52a" jacket="#3a73c9" face={f < t2 ? "suspicious" : "terrified"} sweat={f >= t2} mouth={f >= t2 ? Math.abs(Math.sin(f / 3)) * 0.6 : 0} /></g></>)}</>; };

export const SCENES: Record<string, React.FC<SP>> = { intro_wheels, cards_vortex, cards_final, phone, house_multi, house_red, facade_tilt, title_n1, scroll_you, house_n1_roof, title_n2, title_n3, title_n4, kids_scared, empty_street, title_n5, hide_santa, roof_eyes, title_s1, s1_flying, n2_frozen, chain_s1, s2_lamppost, catch_lamppost, s2_sack, s3_drain, s3_listen, n5_close, s3_away, s4_rise, scroll_write, s4_chained, scroll_cross, sack_pulse, n1_approach, street_notes, far_close, title_s5, s5_catch_n2, sack_four, n3_whistle, s5_three, n4_charge, n5_voice, s5_angry, s5_bag_n5, two_monsters, s5_whistle, bells, chain_neck, drag_santa, kids_exposed, sack_rip, s5_down, stuff_s5, reach_brother, whistle_sack, bony_hand, bells_fall, fight_roof, thrown_climb, count_bones, bite_arm, count_206, fold_horns, survived, pickup, scroll_read, grin, fold_leave, brother_whisper };
