// Test: Comic-Story-Stil („Phantom von Heilbronn“, ~18 s). Panels + Untertitel + Ton.
import React from "react";
import { AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import "@fontsource/playfair-display/900.css";
import "@fontsource/playfair-display/800-italic.css";
import data from "../data/phantom.json";
import { Grain } from "../fx/Fx";
import { SketchDefs, Face, Torso, GloveHand, Swab, PanelCam, INK, G, ink, SKIN, PALS, PalCtx, GradeDefs, Grade, NFace, Rain, Dust, Fog, Pal } from "./kit";
const ACCENT = "#ff2e3d";
const R: React.FC<{ children: React.ReactNode }> = ({ children }) => <g filter="url(#rough)">{children}</g>;
const Gd: React.FC<{ children: React.ReactNode }> = ({ children }) => <Grade id="grade">{children}</Grade>;
const usePal = () => React.useContext(PalCtx);

const SERIF = "'Playfair Display', Georgia, serif";
type P = { d: number };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const BG: React.FC<{ c: string }> = ({ c }) => <rect x={-200} y={-200} width={1480} height={2320} fill={c} />;

const Office: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const pal = usePal();
  return <PanelCam d={d} z={[1.0, 1.12]} oy={-40}>
    <Gd><BG c={G.d3} />
      <rect x={640} y={260} width={330} height={420} fill={G.m} {...ink(6)} />
      <g><clipPath id="win"><rect x={640} y={260} width={330} height={420} /></clipPath><g clipPath="url(#win)"><Rain n={40} c="#ffffff" o={0.5} /></g></g>
      {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={650} y={275 + i * 45} width={310} height={14} fill={G.d2} opacity={0.8} />)}
      <path d="M 330,520 L 260,640 L 430,640 L 360,520 Z" fill={G.d1} {...ink(6)} /><line x1={345} y1={520} x2={345} y2={380} {...ink(8)} />
      <Torso x={600} y={950} s={0.85} kind="coat" />
      <rect x={-100} y={1250} width={1300} height={900} fill={G.d2} {...ink(8)} /><rect x={-100} y={1250} width={1300} height={900} fill="url(#hatch)" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={200 + i * 30} y={1210 - i * 14} width={300} height={60} fill={G.l1} {...ink(5)} transform={`rotate(${-4 + i * 3},350,1230)`} />)}
    </Gd>
    <polygon points="250,640 120,1300 760,1300 420,640" fill={pal.light} opacity={0.22 + Math.sin(f / 3) * 0.02} />
    <Dust n={35} c={pal.light} box={[200, 650, 500, 620]} />
    <R><NFace uid="o1" x={600} y={790} s={0.66} expr="serious" look={[0, 1]} age={1} light={-1} skin="#d9a98a" blink={f % 70 > 66} /></R>
  </PanelCam>; };

const Board: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const pins: [number, number][] = [[240, 560], [820, 600], [260, 1300], [830, 1250], [540, 470], [190, 930], [890, 940]];
  return <PanelCam d={d} z={[1.0, 1.25]} oy={60}>
    <Gd><BG c={G.d2} />
      <rect x={110} y={400} width={860} height={1080} fill={G.m} {...ink(8)} /><rect x={110} y={400} width={860} height={1080} fill="url(#hatch)" opacity={0.4} />
      {pins.map(([x, y], i) => <g key={i}><rect x={x - 80} y={y - 60} width={160} height={120} fill={G.paper} {...ink(5)} transform={`rotate(${(rnd(i) - 0.5) * 16},${x},${y})`} />
        <line x1={x - 50} y1={y - 20} x2={x + 50} y2={y - 20} {...ink(3)} /><line x1={x - 50} y1={y + 10} x2={x + 30} y2={y + 10} {...ink(3)} /></g>)}
      <g transform="translate(540,960)"><path d="M -190,260 C -190,120 -110,80 -70,70 C -150,30 -150,-160 0,-170 C 150,-160 150,30 70,70 C 110,80 190,120 190,260 Z" fill={INK} {...ink(6)} /></g>
    </Gd>
    <R>{pins.map(([x, y], i) => <line key={i} x1={x} y1={y - 50} x2={540} y2={900} stroke={ACCENT} strokeWidth={6} strokeDasharray="900" strokeDashoffset={Math.max(0, 900 - f * 90 + i * 60)} />)}
      {pins.map(([x, y], i) => <circle key={i} cx={x} cy={y - 50} r={14} fill={ACCENT} {...ink(4)} />)}
      <text x={540} y={990} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={190} fill={ACCENT}>?</text></R>
  </PanelCam>; };

const SwabP: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const pal = usePal();
  return <PanelCam d={d} z={[1.05, 1.2]} ox={-30}>
    <Gd><BG c={G.m} /><rect x={-200} y={-200} width={1480} height={2320} fill="url(#dotsL)" />
      <rect x={120} y={300} width={840} height={1150} rx={20} fill={G.l2} opacity={0.6} {...ink(5)} strokeDasharray="30 18" />
      <text x={540} y={420} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={70} fill={G.d1}>BEWEISMITTEL</text></Gd>
    <circle cx={640} cy={760} r={190} fill={pal.rim} opacity={0.18 + Math.sin(f / 4) * 0.05} />
    <R><Swab x={610 + Math.sin(f / 5) * 4} y={760} s={2.2} r={32} /><GloveHand x={430} y={1260} s={1.6} r={-28} /></R>
  </PanelCam>; };

const MapP: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const n = Math.min(40, Math.floor(40 * Math.pow(f / (d * 0.8), 0.8)));
  const land = "M 300,330 C 420,280 560,300 640,340 C 760,330 820,420 800,520 C 880,620 860,760 820,840 C 880,980 820,1120 760,1220 C 780,1380 640,1500 520,1520 C 400,1540 300,1470 280,1360 C 200,1260 240,1120 220,1020 C 150,900 200,760 250,700 C 210,560 220,420 300,330 Z";
  return <PanelCam d={d} z={[1.18, 1.0]}>
    <Gd><BG c={G.d2} /><rect x={-200} y={-200} width={1480} height={2320} fill="url(#dotsL)" />
      <path d={land} fill={G.l1} {...ink(8)} /><path d={land} fill="url(#hatch)" opacity={0.2} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${260 + i * 110},${400 + rnd(i) * 200} Q ${400 + rnd(i + 9) * 300},${900} ${300 + i * 100},${1450}`} fill="none" stroke={G.m} strokeWidth={5} />)}</Gd>
    <R>{Array.from({ length: n }).map((_, i) => { const x = 300 + rnd(i + 3) * 480, y = 420 + rnd(i + 70) * 1020; const age = f - i * (d * 0.8 / 40); const sc = Math.min(1, Math.max(0, age / 4)) * (1 + Math.max(0, 1 - age / 6) * 0.5);
      return <g key={i} transform={`translate(${x},${y}) scale(${sc})`}><circle r={34} fill={ACCENT} opacity={0.2} /><line x1={0} y1={0} x2={8} y2={34} {...ink(4)} /><circle r={15} fill={ACCENT} {...ink(4)} /></g>; })}
      <text x={880} y={1700} textAnchor="end" fontFamily={SERIF} fontWeight={900} fontSize={170} fill={ACCENT} stroke={INK} strokeWidth={6} paintOrder="stroke">{n}</text></R>
  </PanelCam>; };

const WindowP: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const pal = usePal();
  return <PanelCam d={d} z={[1.0, 1.1]} shake={f < 6 ? 10 : 0}>
    <Gd><BG c={G.d3} />
      <rect x={200} y={420} width={680} height={900} fill={G.d1} {...ink(12)} />
      <polygon points="210,430 870,430 870,1310 210,1310" fill={G.m} opacity={0.6} />
      {Array.from({ length: 11 }).map((_, i) => { const a = (i / 11) * Math.PI * 2 + 0.3; const r = 240 + rnd(i) * 300; return <path key={i} d={`M 560,830 L ${560 + Math.cos(a) * r * 0.5 + 20},${830 + Math.sin(a) * r * 0.5} L ${560 + Math.cos(a) * r},${830 + Math.sin(a) * r}`} fill="none" {...ink(5)} />; })}
      <circle cx={560} cy={830} r={70} fill={INK} /></Gd>
    <Rain n={60} c={pal.light} o={0.35} />
    <R>{Array.from({ length: 9 }).map((_, i) => { const y = 900 + f * (18 + rnd(i) * 14) + rnd(i + 4) * 100; return <polygon key={i} transform={`translate(${380 + rnd(i + 1) * 360},${y}) rotate(${f * 12 + i * 40})`} points="0,-30 22,18 -18,24" fill={pal.light} opacity={0.8} {...ink(4)} />; })}</R>
  </PanelCam>; };

const SafeP: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const a = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) }); const pal = usePal();
  return <PanelCam d={d} z={[1.0, 1.08]}>
    <Gd><BG c={G.d2} />
      <rect x={240} y={560} width={600} height={720} fill={G.m} {...ink(10)} /><rect x={290} y={610} width={500} height={620} fill={INK} />
      <line x1={300} y1={900} x2={780} y2={900} stroke={G.d1} strokeWidth={10} />
      <polygon points={`290,610 ${290 - 330 * a},${640 - 40 * a} ${290 - 330 * a},${1200 + 40 * a} 290,1230`} fill={G.l2} {...ink(10)} />
      <circle cx={290 - 180 * a} cy={920} r={60 * Math.max(0.3, a)} fill={G.d1} {...ink(6)} /></Gd>
    <polygon points="290,610 790,610 1100,1900 -20,1900" fill={pal.light} opacity={0.08} />
  </PanelCam>; };

const Siren: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const on = Math.floor(f / 4) % 2 === 0;
  return <PanelCam d={d} z={[1.1, 1.0]}>
    <Gd><BG c={G.d3} /><Fog c="#ffffff" y={1350} o={0.25} />
      <path d="M 80,1420 L 140,1120 C 200,1050 320,1000 380,990 L 700,990 C 770,1000 880,1080 950,1150 L 1000,1420 Z" fill={G.d1} {...ink(9)} />
      <path d="M 260,1000 L 330,860 L 760,860 L 830,1000 Z" fill={G.d2} {...ink(8)} />
      {[260, 820].map((x) => <circle key={x} cx={x} cy={1300} r={110} fill={INK} {...ink(6)} />)}
      <text x={540} y={1230} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={72} fill={G.l1}>POLIZEI</text></Gd>
    <R><rect x={380} y={800} width={150} height={60} rx={10} fill={on ? ACCENT : "#3a1e24"} {...ink(6)} /><rect x={550} y={800} width={150} height={60} rx={10} fill={!on ? "#4f8dff" : "#1c2436"} {...ink(6)} /></R>
    <ellipse cx={on ? 455 : 625} cy={830} rx={300} ry={150} fill={on ? ACCENT : "#4f8dff"} opacity={0.28} />
    <rect x={-200} y={-200} width={1480} height={2320} fill={on ? ACCENT : "#4f8dff"} opacity={0.08} />
  </PanelCam>; };

const CapP: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const on = Math.floor(f / 5) % 2 === 0;
  return <PanelCam d={d} z={[1.0, 1.15]} oy={-60}>
    <Gd><BG c={G.d2} /><rect x={-200} y={-200} width={1480} height={2320} fill="url(#hatch)" opacity={0.4} />
      <g transform="translate(540,1050) rotate(-12)"><ellipse cx={0} cy={60} rx={330} ry={90} fill={INK} opacity={0.4} />
        <path d="M -250,40 C -260,-140 260,-140 250,40 Z" fill={G.d1} {...ink(8)} /><path d="M -280,40 L 280,40 L 230,110 L -230,110 Z" fill={INK} {...ink(7)} />
        <rect x={-260} y={20} width={520} height={30} fill={G.m} {...ink(5)} /><circle cx={0} cy={-50} r={36} fill={G.l1} {...ink(5)} /></g>
      <Fog c="#ffffff" y={1250} o={0.2} /></Gd>
    <Rain n={70} c="#d9e6ff" o={0.4} />
    <rect x={-200} y={-200} width={1480} height={2320} fill={on ? ACCENT : "#4f8dff"} opacity={0.14} />
  </PanelCam>; };

const Press: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const flashes = [3, 9, 14, 22, 28];
  return <PanelCam d={d} z={[1.0, 1.1]}>
    <Gd><BG c={G.d1} />
      {[[180, 1250, 1], [540, 1200, 1.15], [900, 1260, 1]].map(([x, y, s], i) => <g key={i}><Torso x={x} y={y - 200 * s + 260} s={0.75 * s} kind={i === 1 ? "coat" : "sweater"} />
        <path transform={`translate(${x},${y - 260 * s}) scale(${s})`} d="M -150,-80 L -132,-190 L -45,-228 L 60,-224 L 138,-182 L 152,-80 L 150,40 L 112,138 L 40,186 L -40,186 L -112,138 L -150,40 Z" fill={G.d3} {...ink(6)} /></g>)}
      {[[300, 900, -20], [760, 860, 20], [540, 1000, 0]].map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y}) rotate(${r})`}><rect x={-14} y={20} width={28} height={260} fill={INK} /><ellipse rx={50} ry={70} fill={G.d2} {...ink(6)} /><ellipse rx={50} ry={70} fill="url(#hatchX)" /></g>)}</Gd>
    {flashes.map((k, i) => (f >= k && f < k + 3) && <g key={i} transform={`translate(${200 + rnd(i) * 680},${500 + rnd(i + 5) * 400})`}><polygon points="0,-180 30,-30 180,0 30,30 0,180 -30,30 -180,0 -30,-30" fill="#fff" /><circle r={60} fill="#fff" /></g>)}
    {flashes.some((k) => f >= k && f < k + 2) && <rect x={-200} y={-200} width={1480} height={2320} fill="#fff" opacity={0.35} />}
  </PanelCam>; };

const Paper: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const t = interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <g><Gd><BG c={G.d3} /><rect x={-200} y={-200} width={1480} height={2320} fill="url(#dotsL)" /></Gd><PanelCam d={d} z={[1.0, 1.06]}>
    <g transform={`translate(540,960) rotate(${(1 - t) * 540 - 4}) scale(${0.1 + t * 0.9}) translate(-540,-960)`}>
      <Gd><rect x={110} y={330} width={860} height={1260} fill={G.paper} {...ink(8)} />
        <text x={540} y={440} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={70} fill={INK}>Der Abendkurier</text>
        <line x1={150} y1={470} x2={930} y2={470} {...ink(5)} />
        <text x={540} y={600} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={100} fill={INK}>DAS PHANTOM</text>
        <text x={540} y={790} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={800} fontSize={44} fill={G.d1}>DNA an 40 Tatorten – wer ist diese Frau?</text>
        <rect x={160} y={840} width={400} height={480} fill={G.l1} {...ink(5)} />
        <g transform="translate(360,1100) scale(0.85)"><path d="M -190,260 C -190,120 -110,80 -70,70 C -150,30 -150,-160 0,-170 C 150,-160 150,30 70,70 C 110,80 190,120 190,260 Z" fill={G.d2} {...ink(5)} /></g>
        {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={600} y1={860 + i * 38} x2={920 - (i % 3) * 30} y2={860 + i * 38} stroke={G.m} strokeWidth={10} />)}
        {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={160} y1={1370 + i * 36} x2={920 - (i % 2) * 60} y2={1370 + i * 36} stroke={G.m} strokeWidth={10} />)}</Gd>
      <R><text x={540} y={720} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={84} fill={ACCENT}>VON HEILBRONN</text>
        <text x={360} y={1140} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={150} fill={ACCENT}>?</text></R>
    </g></PanelCam></g>; };

const Detective: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const late = f > d * 0.55; const pal = usePal();
  return <PanelCam d={d} z={[1.0, 1.1]} oy={30}>
    <Gd><BG c={G.d2} /><rect x={-200} y={-200} width={1480} height={2320} fill="url(#dotsL)" /><Torso x={540} y={1170} s={1.8} kind="coat" /></Gd>
    <rect x={-200} y={-200} width={700} height={2320} fill={pal.light} opacity={0.1} />
    <Rain n={30} c={pal.rim} o={0.25} />
    <R><NFace uid="d1" x={540} y={830} s={1.9} expr={late ? "suspicious" : "serious"} look={late ? [1, 0] : [-0.6, 0.5]} age={1} light={-1} skin="#d9a98a" blink={f > 8 && f < 11} /></R>
  </PanelCam>; };

const Speed: React.FC<{ n?: number; c?: string }> = ({ n = 46, c = INK }) => { const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const a = (i / n) * Math.PI * 2 + rnd(i + f % 3) * 0.05; const r0 = 520 + rnd(i) * 160; return <line key={i} x1={540 + Math.cos(a) * r0} y1={900 + Math.sin(a) * r0} x2={540 + Math.cos(a) * 1500} y2={900 + Math.sin(a) * 1500} stroke={c} strokeWidth={4 + rnd(i + 2) * 8} />; })}</g>; };

const Shock: React.FC<P> = ({ d }) => { const pal = usePal();
  return <PanelCam d={d} z={[1.0, 1.16]} shake={7}>
    <Gd><BG c={G.l1} /><Speed /><Torso x={540} y={1290} s={2.2} kind="coat" /></Gd>
    <Speed n={24} c={pal.rim} />
    <R><NFace uid="s1" x={540} y={860} s={2.3} expr="shock" sweat={1} age={1} light={1} skin="#d9a98a" /></R>
  </PanelCam>; };

const Eyes: React.FC<P> = ({ d }) => <PanelCam d={d} z={[1.0, 1.12]} shake={4}>
  <Gd><BG c={G.d1} /></Gd>
  <R><NFace uid="e1" x={540} y={1120} s={5} expr="shock" sweat={1} age={1} light={1} skin="#d9a98a" /></R>
</PanelCam>;

const Black: React.FC<P> = () => { const f = useCurrentFrame(); const p = Math.max(0, Math.sin(f / 4.5)) * 0.12;
  return <g><BG c="#050505" /><circle cx={540} cy={960} r={500} fill="#ff2e3d" opacity={p * 0.35} /></g>; };

const Factory: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const pal = usePal();
  return <PanelCam d={d} z={[1.06, 1.0]}>
    <Gd><BG c={G.l2} />
      {Array.from({ length: 5 }).map((_, i) => <rect key={i} x={60 + i * 200} y={180} width={150} height={300} fill={G.paper} {...ink(4)} />)}
      <Torso x={540} y={960} s={1.0} kind="smock" />
      <rect x={-100} y={1240} width={1300} height={90} fill={G.m} {...ink(7)} />
      {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={((i * 110 + f * 6) % 1320) - 100} cy={1340} r={26} fill={G.d1} {...ink(5)} />)}
      {Array.from({ length: 4 }).map((_, i) => { const x = ((i * 330 + f * 6) % 1320) - 160; return <g key={i} transform={`translate(${x},1140)`}><rect width={170} height={100} fill={G.l1} {...ink(6)} /><text x={85} y={62} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={24} fill={INK}>STERIL</text></g>; })}</Gd>
    {Array.from({ length: 5 }).map((_, i) => <polygon key={i} points={`${60 + i * 200},480 ${210 + i * 200},480 ${300 + i * 200},1250 ${-40 + i * 200},1250`} fill={pal.light} opacity={0.12} />)}
    <Dust n={30} c="#ffffff" />
    <R><NFace uid="w1" x={540} y={740} s={0.9} expr="smile" female hair="hairnet" look={[0.3, 0.7]} light={-1} skin="#b9785a" blink={f % 50 > 46} />
      <g transform={`translate(${760 + Math.sin(f / 4) * 10},1060)`}><Swab s={0.8} r={70} /></g>
      <path d="M 300,1050 C 320,980 380,960 420,990" fill="#b9785a" {...ink(6)} /><path d="M 780,1050 C 760,980 700,960 660,990" fill="#b9785a" {...ink(6)} /></R>
  </PanelCam>; };

const SwabBox: React.FC<P> = ({ d }) => { const f = useCurrentFrame(); const c = interpolate(f, [4, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <PanelCam d={d} z={[1.0, 1.18]}>
    <Gd><BG c={G.l2} /><rect x={-200} y={-200} width={1480} height={2320} fill="url(#dots)" opacity={0.5} />
      {Array.from({ length: 9 }).map((_, i) => <Swab key={i} x={300 + i * 60} y={560 + (i % 2) * 30} s={1.1} r={(i - 4) * 4} />)}
      <rect x={220} y={700} width={640} height={720} fill={G.paper} {...ink(9)} /><rect x={220} y={700} width={640} height={720} fill="url(#hatch)" opacity={0.2} />
      <text x={540} y={960} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={54} fill={INK}>WATTESTÄBCHEN</text>
      <text x={540} y={1070} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={96} fill={INK}>STERIL</text>
      <text x={540} y={1150} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={800} fontSize={40} fill={G.d1}>für Spurensicherung</text></Gd>
    <R><ellipse cx={540} cy={1030} rx={330} ry={170} fill="none" stroke={ACCENT} strokeWidth={14} strokeDasharray={1700} strokeDashoffset={1700 * (1 - c)} transform="rotate(-6,540,1030)" /></R>
  </PanelCam>; };

const Cta: React.FC<P> = () => { const f = useCurrentFrame(); const w = ["Schick", "das", "jemandem,", "der", "Krimis", "liebt."]; const n = Math.min(w.length, Math.floor(f / 4) + 1);
  return <g><Gd><BG c={G.paper} /><rect x={-200} y={-200} width={1480} height={2320} fill="url(#dots)" opacity={0.25} /></Gd>
    <text x={540} y={860} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={800} fontSize={92} fill={INK}>{w.slice(0, Math.min(n, 3)).join(" ")}</text>
    <text x={540} y={990} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={800} fontSize={92} fill={INK}>{w.slice(3, n).join(" ")}</text>
    {n >= w.length && <R><path d={`M 230,1040 Q 540,${1080 + Math.sin(f / 3) * 4} 850,1030`} fill="none" stroke={ACCENT} strokeWidth={12} strokeLinecap="round" /></R>}
  </g>; };

const PAL_OF: Record<string, keyof typeof PALS> = { office: "night", board: "case", swab: "case", map: "case", window: "crime", safe: "crime", siren: "crime", cap: "crime", press: "press", paper: "paper", detective: "night", shock: "shock", eyes: "shock", black: "night", factory: "factory", swabbox: "factory", cta: "paper" };

const PANELS: Record<string, React.FC<P>> = { office: Office, board: Board, swab: SwabP, map: MapP, window: WindowP, safe: SafeP, siren: Siren, cap: CapP, press: Press, paper: Paper, detective: Detective, shock: Shock, eyes: Eyes, black: Black, factory: Factory, swabbox: SwabBox, cta: Cta };
const NO_CAPS = new Set(["cta", "black"]);

const Caps: React.FC = () => { const f = useCurrentFrame(); const t = f / 30;
  const W = data.words as { w: string; s: number; e: number; hot: boolean }[];
  // Gruppen aus 1–2 Wörtern
  const chunks: { ws: typeof W; s: number; e: number }[] = []; let cur: typeof W = [];
  W.forEach((w, i) => { cur.push(w); const next = W[i + 1]; const len = cur.map((x) => x.w).join(" ").length;
    if (!next || cur.length >= 2 || len > 11 || /[.,:]$/.test(w.w) || next.s - w.e > 0.2) { chunks.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; } });
  const c = chunks.find((k, i) => t >= k.s && t < (chunks[i + 1] ? Math.min(chunks[i + 1].s, k.e + 0.35) : k.e + 0.35));
  const panel = data.panels.find((p) => f >= p.from && f < p.from + p.dur);
  if (!c || (panel && NO_CAPS.has(panel.key))) return null;
  const pop = Math.min(1, (t - c.s) * 12);
  return <div style={{ position: "absolute", top: 1360, width: "100%", textAlign: "center", transform: `scale(${0.85 + pop * 0.15})` }}>
    {c.ws.map((w, i) => <span key={i} style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 104, color: w.hot ? "#ff3b45" : "#fff", WebkitTextStroke: "10px #111", paintOrder: "stroke fill", textShadow: "0 8px 0 #111, 0 0 30px rgba(0,0,0,0.6)", margin: "0 14px" }}>{w.w.replace(/[.,:]$/, "")}</span>)}
  </div>; };

export const PHANTOM_TOTAL = data.total;
export const PhantomTest: React.FC = () => <AbsoluteFill style={{ background: "#000" }}>
  {data.panels.map((p) => { const El = PANELS[p.key]; return <Sequence key={p.key} from={p.from} durationInFrames={p.dur}>
    <AbsoluteFill><PalCtx.Provider value={PALS[PAL_OF[p.key]]}><svg width={1080} height={1920} viewBox="0 0 1080 1920"><SketchDefs /><GradeDefs pal={PALS[PAL_OF[p.key]]} id="grade" /><El d={p.dur} /><rect width={1080} height={1920} fill="url(#vig)" /></svg></PalCtx.Provider></AbsoluteFill>
  </Sequence>; })}
  <Grain amount={0.09} />
  <Caps />
  <Audio src={staticFile("phantom_mix.wav")} />
</AbsoluteFill>;
