// Remake: 72 Szenen, Timing aus src/data/shots.json (gebaut von build/timeline.py)
import React from "react";
import shots from "../data/shots.json";
import { SCENES } from "../remake/scenes";
import { KidGreen, KidYellow, Russhorn, RussFace, Haengling, Eisgerippe, Kettenhund, Stimmendieb, MaskFace, Nachtauge, Brumm, Nebelmutter, Frostmaeher, Knochenpfeifer, Santa } from "../remake/chars";
export const FPS = 30;
export type Shot = { id: string; dur: number; fadeIn?: number; fadeOut?: number; beat: string; El: React.FC };
type J = { key: string; from: number; dur: number; lines: { s: number; e: number }[] };
export const SHOTS: Shot[] = (shots as J[]).map((s, i) => { const C = SCENES[s.key]; if (!C) throw new Error("missing scene " + s.key);
  const El: React.FC = () => <C d={s.dur} L={s.lines} />; return { id: `${i}_${s.key}`, dur: s.dur, beat: s.key, El }; });
const one = (n: React.ReactNode) => () => n;
export const CAST: { name: string; role: string; draw: (facing: "front" | "left" | "right") => React.ReactNode }[] = [
  { name: "Kind Grün", role: "du (Erzählperspektive)", draw: (fc) => <KidGreen x={0} y={0} s={1} facing={fc} face="smile" /> },
  { name: "Kind Gelb", role: "dein kleiner Bruder", draw: (fc) => <KidYellow x={0} y={0} s={0.85} facing={fc} face="scared" /> },
];
export const MONSTER_SHEET: { name: string; draw: () => React.ReactNode; face: () => React.ReactNode }[] = [
  { name: "RUSSHORN (statt Krampus)", draw: one(<Russhorn x={0} y={0} s={1} />), face: one(<RussFace />) },
  { name: "KNOCHENPFEIFER (statt El Silbón)", draw: one(<Knochenpfeifer x={0} y={0} s={1.2} />), face: one(<Knochenpfeifer x={540} y={3000} s={2.6} mouth="grin" />) },
  { name: "HÄNGLING (statt Rake)", draw: one(<Haengling x={0} y={0} s={1.3} />), face: one(<Haengling x={540} y={2400} s={2.5} />) },
  { name: "EISGERIPPE (statt Wendigo)", draw: one(<Eisgerippe x={0} y={0} s={1.2} upright />), face: one(<Eisgerippe x={300} y={1400} s={2.2} />) },
  { name: "KETTENHUND (statt Dogman)", draw: one(<Kettenhund x={0} y={0} s={1} />), face: one(<Kettenhund x={540} y={3400} s={2.6} />) },
  { name: "STIMMENDIEB (statt Skinwalker)", draw: one(<Stimmendieb x={0} y={0} s={1.2} />), face: one(<g transform="translate(540,1000) scale(2.6)"><MaskFace /></g>) },
  { name: "NACHTAUGE (statt Mothman)", draw: one(<Nachtauge x={0} y={0} s={1.2} />), face: one(<Nachtauge x={540} y={2600} s={2.2} />) },
  { name: "BRUMM (statt Bigfoot)", draw: one(<Brumm x={0} y={0} s={1.2} />), face: one(<Brumm x={540} y={3200} s={2.6} />) },
  { name: "NEBELMUTTER (statt La Llorona)", draw: one(<Nebelmutter x={0} y={0} s={1.2} />), face: one(<Nebelmutter x={540} y={3300} s={2.8} />) },
  { name: "FROSTMÄHER (statt Grim Reaper)", draw: one(<Frostmaeher x={0} y={0} s={1.2} raise={1} />), face: one(<Frostmaeher x={540} y={3000} s={2.6} />) },
  { name: "SANTA (Requisit)", draw: one(<Santa x={0} y={0} s={1.3} />), face: one(<Santa x={540} y={2300} s={2.6} />) },
];
