import React from "react";
import { PhantomTest, PHANTOM_TOTAL } from "./comic/PhantomTest";
import { Test3D } from "./three/Test3D";
import { PutzVideo, PUTZ_TOTAL } from "./explainer/PutzVideo";
import { Composition, AbsoluteFill, Sequence, Audio, Freeze, staticFile } from "remotion";
import { SHOTS, CAST, MONSTER_SHEET, FPS } from "./scenes/story";
import { Shot } from "./fx/Fx";
import { Captions } from "./fx/Captions";
import { Grain } from "./fx/Fx";
import words from "./data/words.json";
import cfg from "./data/config.json";
import { TITLE_FONT as fontFamily } from "./fonts";
const total = SHOTS.reduce((a, s) => a + s.dur, 0);

const Video: React.FC = () => { let at = 0;
  return <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((s) => { const from = at; at += s.dur; return <Sequence key={s.id} from={from} durationInFrames={s.dur}><Shot dur={s.dur} fadeIn={s.fadeIn} fadeOut={s.fadeOut}><s.El /></Shot></Sequence>; })}
    <Grain amount={0.06} />
    <Captions words={words as any} upper={cfg.captionsUpper} hotColor={cfg.hotColor} />
    {cfg.audio && <Audio src={staticFile(cfg.audio)} />}
  </AbsoluteFill>; };

// Storyboard: one frozen frame per shot, numbered, with the beat text — for approval before rendering.
const Storyboard: React.FC = () => { const cols = 4, cw = 1080 / cols * 1.5, ch = cw * 16 / 9;
  return <AbsoluteFill style={{ background: "#111", flexDirection: "row", flexWrap: "wrap", padding: 30, gap: 30, alignContent: "flex-start" }}>
    {SHOTS.map((s, i) => <div key={s.id} style={{ width: cw, fontFamily, color: "#eee" }}>
      <div style={{ width: cw, height: ch, overflow: "hidden", position: "relative", border: "3px solid #444" }}>
        <div style={{ width: 1080, height: 1920, transform: `scale(${cw / 1080})`, transformOrigin: "0 0", position: "absolute" }}><Freeze frame={Math.floor(s.dur * 0.75)}><s.El /></Freeze></div></div>
      <div style={{ fontSize: 30, marginTop: 8 }}>{i + 1}. {(s.dur / FPS).toFixed(1)}s</div><div style={{ fontSize: 22, color: "#aaa", fontFamily: "sans-serif" }}>{s.beat}</div></div>)}
  </AbsoluteFill>; };

const Sheet: React.FC = () => <AbsoluteFill style={{ background: "#1a1f33", fontFamily, color: "#eee", padding: 50 }}>
  <div style={{ fontSize: 70 }}>CHARACTER SHEET</div>
  {CAST.map((c) => <div key={c.name} style={{ display: "flex", alignItems: "flex-end", marginTop: 30 }}>
    <div style={{ width: 400 }}><div style={{ fontSize: 54 }}>{c.name}</div><div style={{ fontSize: 26, color: "#aab", fontFamily: "sans-serif" }}>{c.role}</div></div>
    {(["front", "left", "right"] as const).map((fc) => <svg key={fc} width={360} height={560} viewBox="-250 -620 500 680">{c.draw(fc)}</svg>)}</div>)}
  {MONSTER_SHEET.map((m) => <div key={m.name} style={{ display: "flex", alignItems: "center", marginTop: 30, background: "#2a3560", padding: 20, gap: 20 }}>
    <div style={{ width: 360 }}><div style={{ fontSize: 54, color: "#ff3b30" }}>{m.name}</div><div style={{ fontSize: 26, color: "#ccd", fontFamily: "sans-serif" }}>the monster · full body + face</div></div>
    <svg width={760} height={1000} viewBox="-700 -1450 1400 1550">{m.draw()}</svg>
    <div style={{ width: 560, height: 1000, overflow: "hidden", border: "4px solid #111" }}><svg width={560} height={1000} viewBox="0 0 1080 1920" overflow="visible"><rect width={1080} height={1920} fill="#1c2750" />{m.face()}</svg></div></div>)}
</AbsoluteFill>;

export const Root: React.FC = () => <>
  <Composition id="HorrorShort" component={Video} durationInFrames={total} fps={FPS} width={1080} height={1920} />
  <Composition id="Storyboard" component={Storyboard} durationInFrames={3000} fps={FPS} width={2400} height={Math.max(1600, Math.ceil(SHOTS.length / 4) * 1050 + 60)} />
  <Composition id="CharacterSheet" component={Sheet} durationInFrames={1} fps={FPS} width={2000} height={260 + CAST.length * 620 + MONSTER_SHEET.length * 1080} />
  <Composition id="Test3D" component={Test3D} durationInFrames={90} fps={FPS} width={1080} height={1920} />
  <Composition id="PhantomTest" component={PhantomTest} durationInFrames={PHANTOM_TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="PutzVideo" component={PutzVideo} durationInFrames={PUTZ_TOTAL} fps={30} width={1080} height={1920} />
</>;
