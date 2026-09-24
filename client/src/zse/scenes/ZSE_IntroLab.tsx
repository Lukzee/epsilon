import { Canvas } from "@react-three/fiber";
import { Environment, Html, OrbitControls } from "@react-three/drei";
import { Physics, RigidBody } from "@react-three/rapier";
import { useEffect } from "react";
import { ZSE_InteractiveObject } from "../interaction/ZSE_InteractiveObject";
import { ZSE_SceneManager } from "../core/ZSE_SceneManager";

interface ZSE_IntroLabProps { studentId: string; lessonId: string; }

function ZSE_Label({ children, position }: { children: React.ReactNode; position: [number, number, number] }) {
  return <Html position={position} center distanceFactor={8} className="zse-scene-label"><span>{children}</span></Html>;
}

function ZSE_Bench() {
  return <>
    <mesh position={[0, 0.72, 0]} castShadow receiveShadow><boxGeometry args={[6.6, 0.16, 2.35]} /><meshStandardMaterial color="#d8e0dc" roughness={0.42} /></mesh>
    <mesh position={[0, 0.48, 0]} castShadow><boxGeometry args={[6.25, 0.38, 2.05]} /><meshStandardMaterial color="#1c2a2b" roughness={0.58} /></mesh>
    {[-2.7, 2.7].map((x) => <mesh key={x} position={[x, 0.25, 0]} castShadow><boxGeometry args={[0.18, 0.5, 1.9]} /><meshStandardMaterial color="#0e171b" /></mesh>)}
    <mesh position={[0, 0.03, 0]} receiveShadow><boxGeometry args={[20, 0.1, 20]} /><meshStandardMaterial color="#16282b" roughness={0.9} /></mesh>
  </>;
}

export function ZSE_IntroLab({ studentId, lessonId }: ZSE_IntroLabProps) {
  useEffect(() => {
    ZSE_SceneManager.loadScene({ name: "ZSE_IntroLab", studentId, lessonId });
    return () => ZSE_SceneManager.unloadScene();
  }, [studentId, lessonId]);

  return <div className="w-full h-full zse-canvas-wrap">
    <Canvas camera={{ position: [0, 2.2, 6.8], fov: 48 }} shadows dpr={[1, 1.5]} gl={{ antialias: true }}>
      <color attach="background" args={["#071218"]} />
      <fog attach="fog" args={["#071218", 9, 24]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[-4, 8, 5]} intensity={2.2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <pointLight position={[0, 3.4, -2]} intensity={4} color="#9ef0d0" distance={10} />
      <Environment preset="warehouse" />
      <Physics gravity={[0, -9.81, 0]}>
        <RigidBody type="fixed" colliders="cuboid"><ZSE_Bench /></RigidBody>
        <RigidBody type="fixed" colliders="cuboid"><mesh position={[0, 2.8, -2.25]} receiveShadow><boxGeometry args={[9, 5.5, 0.2]} /><meshStandardMaterial color="#102226" roughness={0.95} /></mesh></RigidBody>

        <mesh position={[0, 2.5, -2.1]}><boxGeometry args={[7.5, 0.05, 0.05]} /><meshStandardMaterial color="#9ef0d0" emissive="#45c7a0" emissiveIntensity={2} /></mesh>
        <ZSE_Label position={[-2.55, 2.15, -2.05]}>ANALYTICS BAY / A-01</ZSE_Label>
        <ZSE_Label position={[0, 1.45, -1.2]}>CHEMISTRY ANALYZER</ZSE_Label>
        <ZSE_Label position={[2.2, 1.45, -1.15]}>SPECIMEN HANDLING</ZSE_Label>

        <ZSE_InteractiveObject id="power_button" name="Analyzer power" position={[-2.3, 1.05, -0.88]} geometry={<cylinderGeometry args={[0.14, 0.14, 0.08, 24]} />} material={<meshStandardMaterial color="#f27457" emissive="#b73725" emissiveIntensity={0.35} />} />
        <ZSE_InteractiveObject id="main_console" name="Readiness console" position={[-0.85, 1.28, -0.92]} geometry={<boxGeometry args={[1.05, 0.58, 0.35]} />} material={<meshStandardMaterial color="#203c40" emissive="#267b75" emissiveIntensity={0.45} />}><mesh position={[0, 0.02, 0.19]}><planeGeometry args={[0.72, 0.3]} /><meshStandardMaterial color="#a3f1d3" emissive="#64d6b2" emissiveIntensity={1.2} /></mesh></ZSE_InteractiveObject>
        <ZSE_InteractiveObject id="centrifuge" name="Centrifuge" position={[0.75, 1.1, -0.78]} geometry={<cylinderGeometry args={[0.52, 0.58, 0.48, 32]} />} material={<meshStandardMaterial color="#b9c6c1" metalness={0.3} roughness={0.28} />} />
        <ZSE_InteractiveObject id="sample_rack" name="Specimen rack" position={[2.1, 1.05, -0.78]} geometry={<boxGeometry args={[0.75, 0.35, 0.6]} />} material={<meshStandardMaterial color="#f0a15a" roughness={0.44} />} />
        <ZSE_InteractiveObject id="pipette" name="Calibrated pipette" position={[2.35, 1.02, 0.36]} geometry={<capsuleGeometry args={[0.11, 0.7, 6, 12]} />} material={<meshStandardMaterial color="#e4ece7" metalness={0.15} roughness={0.3} />} draggable />
        <ZSE_InteractiveObject id="biohazard_bin" name="Biohazard waste" position={[-2.25, 1.03, 0.4]} geometry={<boxGeometry args={[0.55, 0.62, 0.55]} />} material={<meshStandardMaterial color="#e5b85d" />} />
        <mesh position={[0, 1.17, 0.38]}><cylinderGeometry args={[0.22, 0.22, 0.45, 24]} /><meshStandardMaterial color="#93d6d2" transparent opacity={0.55} roughness={0.1} /></mesh>
        <ZSE_Label position={[0, 1.65, 0.38]}>CONTROL SAMPLE</ZSE_Label>
      </Physics>
      <OrbitControls enablePan={false} minDistance={4.5} maxDistance={9} maxPolarAngle={Math.PI / 2.05} target={[0, 1.15, -0.4]} enableDamping dampingFactor={0.08} />
    </Canvas>
  </div>;
}

