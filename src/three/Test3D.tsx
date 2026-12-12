import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

// Toon-Gradient (3 Stufen) für Cartoon-Look
const useToon = () => useMemo(() => { const t = new THREE.DataTexture(new Uint8Array([60, 140, 255]), 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; }, []);
const T: React.FC<{ c: string; g: THREE.Texture; e?: string }> = ({ c, g, e }) => <meshToonMaterial color={c} gradientMap={g} emissive={e ?? "#000"} />;

const Figure: React.FC<{ f: number; g: THREE.Texture }> = ({ f, g }) => {
  const bob = Math.sin(f / 6) * 0.05, step = Math.sin(f / 6) * 0.5;
  return <group position={[0, bob, 0]}>
    <mesh position={[0, 1.6, 0]} scale={[0.9, 1.25, 0.7]}><sphereGeometry args={[1, 48, 48]} /><T c="#3b2a20" g={g} /></mesh>
    <mesh position={[0, 3.15, 0]}><sphereGeometry args={[0.62, 48, 48]} /><T c="#3b2a20" g={g} /></mesh>
    {[-1, 1].map((s) => <group key={s}>
      <mesh position={[0.38 * s, 3.85, 0]} rotation={[0, 0, -0.45 * s]}><coneGeometry args={[0.14, 1.1, 24]} /><T c="#1a120c" g={g} /></mesh>
      <mesh position={[0.23 * s, 3.25, 0.55]}><sphereGeometry args={[0.11, 24, 24]} /><meshBasicMaterial color="#ffb21e" /></mesh>
      <mesh position={[0.95 * s, 1.9, 0]} rotation={[step * s, 0, 0.35 * s]}><capsuleGeometry args={[0.18, 1.2, 8, 16]} /><T c="#2c1f17" g={g} /></mesh>
      <mesh position={[0.4 * s, 0.35, 0]} rotation={[-step * s, 0, 0]}><capsuleGeometry args={[0.2, 0.6, 8, 16]} /><T c="#2c1f17" g={g} /></mesh>
    </group>)}
  </group>;
};

export const Test3D: React.FC = () => {
  const f = useCurrentFrame(); const { width, height, durationInFrames } = useVideoConfig(); const g = useToon();
  const a = interpolate(f, [0, durationInFrames], [-0.6, 0.6], { easing: Easing.inOut(Easing.sin) });
  const r = interpolate(f, [0, durationInFrames], [11, 7.5]);
  return <ThreeCanvas width={width} height={height} camera={{ fov: 40, position: [Math.sin(a) * r, 2.6, Math.cos(a) * r] }} style={{ background: "#0b0f24" }}>
    <CamLook a={a} r={r} />
    <fog attach="fog" args={["#0b0f24", 9, 30]} />
    <ambientLight intensity={0.35} color="#8090ff" />
    <directionalLight position={[4, 8, 6]} intensity={1.6} color="#b8c4ff" />
    <pointLight position={[0, 4.5, -3]} intensity={30} color="#ff2a2a" distance={14} />
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><T c="#1c2238" g={g} /></mesh>
    <mesh position={[0, 2.5, -5]}><boxGeometry args={[9, 5, 3]} /><T c="#2a3560" g={g} /></mesh>
    <mesh position={[0, 6.2, -5]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[6.6, 2.6, 4]} /><T c="#1d1420" g={g} /></mesh>
    {Array.from({ length: 16 }).map((_, i) => <mesh key={i} position={[-4.2 + i * 0.56, 5.05, -3.4]}><sphereGeometry args={[0.1, 12, 12]} /><meshBasicMaterial color={(Math.floor(f / 8) + i) % 2 ? "#ff3030" : "#ff9090"} /></mesh>)}
    <group position={[0, 0, interpolate(f, [0, durationInFrames], [-1.5, 1.2])]}><Figure f={f} g={g} /></group>
  </ThreeCanvas>;
};
const CamLook: React.FC<{ a: number; r: number }> = ({ a, r }) => { const cam = useThree((s: any) => s.camera); cam.position.set(Math.sin(a) * r, 2.6, Math.cos(a) * r); cam.lookAt(0, 2, 0); return null; };
