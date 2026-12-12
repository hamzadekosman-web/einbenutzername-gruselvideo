import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { TITLE_FONT as fontFamily } from "../fonts";
// The "monster dossier" card every reference reel uses at the name-drop:
// NAME · [ subtitle · region ] · THREAT LEVEL bar filling to red · framed portrait · one-line rule.
export const ThreatCard: React.FC<{ name: string; sub: string; level?: string; rule?: string; portrait: React.ReactNode; bg?: string }> = ({ name, sub, level = "EXTREME", rule, portrait, bg = "#120507" }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const inS = spring({ frame: f, fps, config: { damping: 14 } }); const fill = interpolate(f, [10, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const segs = 14;
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #2a0c10 0%, ${bg} 70%)`, alignItems: "center", fontFamily, color: "#eee" }}>
    <div style={{ marginTop: 230, fontSize: 130, fontWeight: 700, letterSpacing: 4, transform: `scale(${0.8 + 0.2 * inS})`, opacity: inS, textShadow: "0 0 30px rgba(255,40,40,0.4)" }}>{name}</div>
    <div style={{ fontSize: 34, color: "#d23a2a", letterSpacing: 3, marginTop: 6 }}>[ {sub} ]</div>
    <div style={{ fontSize: 24, letterSpacing: 6, marginTop: 34, color: "#aaa" }}>THREAT LEVEL</div>
    <div style={{ display: "flex", gap: 6, marginTop: 12, padding: 8, border: "3px solid #555" }}>
      {Array.from({ length: segs }).map((_, i) => { const on = i / segs < fill; const col = i < 4 ? "#3fae49" : i < 8 ? "#e0b73a" : i < 11 ? "#e07a2a" : "#d3201b";
        return <div key={i} style={{ width: 34, height: 34, background: on ? col : "#2a2a2a" }} />; })}
    </div>
    <div style={{ fontSize: 40, fontWeight: 700, color: "#ff3b30", marginTop: 10, opacity: fill > 0.95 ? (Math.floor(f / 6) % 2 ? 1 : 0.4) : 0 }}>{level}</div>
    <div style={{ width: 760, height: 760, marginTop: 40, border: "10px solid #ddd", boxShadow: "0 0 60px rgba(0,0,0,0.9)", overflow: "hidden", position: "relative", background: "#0d1630" }}>
      <svg width="760" height="760" viewBox="0 0 1080 1080">{portrait}</svg>
    </div>
    {rule && <div style={{ fontSize: 30, letterSpacing: 2, marginTop: 34, color: "#ccc", textAlign: "center", padding: "0 80px" }}>{rule}</div>}
  </AbsoluteFill>;
};
