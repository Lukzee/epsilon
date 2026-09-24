import { Canvas } from "@react-three/fiber";
import { Environment, Html, OrbitControls } from "@react-three/drei";
import { Physics, RigidBody } from "@react-three/rapier";
import { useEffect, useState } from "react";
import { ZSE_InteractiveObject } from "../interaction/ZSE_InteractiveObject";
import { ZSE_SceneManager } from "../core/ZSE_SceneManager";

interface ZSE_CentrifugeLabProps { studentId: string; lessonId: string; }
function ZSE_Label({ children, position }: { children: React.ReactNode; position: [number, number, number] }) {
  return <Html position={position} center distanceFactor={8} className="zse-scene-label"><span>{children}</span></Html>;
}

export function ZSE_CentrifugeLab({ studentId, lessonId }: ZSE_CentrifugeLabProps) {
  const [lidOpen, setLidOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);
  useEffect(() => {
    ZSE_SceneManager.loadScene({ name: "ZSE_CentrifugeLab", studentId, lessonId });
    return () => ZSE_SceneManager.unloadScene();
  }, [studentId, lessonId]);

  return <div className="w-full h-full zse-canvas-wrap">
    <Canvas camera={{ position: [0, 2.2, 6.8], fov: 48 }} shadows dpr={[1, 1.5]} gl={{ antialias: true }}>
      <color attach="background" args={["#071218"]} /><fog attach="fog" args={["#071218", 9, 24]} />
      <ambientLight intensity={0.8} /><directionalLight position={[-4, 8, 5]} intensity={2.3} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} /><pointLight position={[0, 3.3, -2]} intensity={4} color="#9ef0d0" distance={10} /><Environment preset="warehouse" />
      <Physics gravity={[0, -9.81, 0]}>
        <RigidBody type="fixed" colliders="cuboid"><mesh position={[0, 0.03, 0]} receiveShadow><boxGeometry args={[20, 0.1, 20]} /><meshStandardMaterial color="#16282b" roughness={0.9} /></mesh></RigidBody>
        <RigidBody type="fixed" colliders="cuboid"><mesh position={[0, 2.8, -2.25]} receiveShadow><boxGeometry args={[9, 5.5, 0.2]} /><meshStandardMaterial color="#102226" roughness={0.95} /></mesh></RigidBody>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[6.6, 0.16, 2.35]} /><meshStandardMaterial color="#d8e0dc" roughness={0.42} /></mesh>
        <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[6.25, 0.4, 2.05]} /><meshStandardMaterial color="#1c2a2b" roughness={0.58} /></mesh>
        <mesh position={[0, 2.5, -2.1]}><boxGeometry args={[7.5, 0.05, 0.05]} /><meshStandardMaterial color="#9ef0d0" emissive="#45c7a0" emissiveIntensity={2} /></mesh>
        <ZSE_Label position={[-2.35, 2.15, -2.05]}>MODULE 02 / CENTRIFUGE BAY</ZSE_Label>
        <ZSE_Label position={[0, 1.75, -1.15]}>BALANCE BEFORE SPIN</ZSE_Label>

        <group position={[0, 1.15, -0.25]}>
          <mesh castShadow><cylinderGeometry args={[1.05, 1.12, 0.72, 48]} /><meshStandardMaterial color="#b8c6c2" metalness={0.35} roughness={0.3} /></mesh>
          <mesh position={[0, 0.42, 0]} rotation={[lidOpen ? -0.5 : 0, 0, 0]} castShadow><cylinderGeometry args={[0.9, 0.94, 0.12, 48]} /><meshStandardMaterial color="#263c3d" metalness={0.25} roughness={0.25} /></mesh>
          <mesh position={[0, 0.49, 0]}><cylinderGeometry args={[0.56, 0.56, 0.035, 32]} /><meshStandardMaterial color={isReady ? "#a3f1d3" : "#efb36e"} emissive={isReady ? "#42c59a" : "#b8642f"} emissiveIntensity={1.3} /></mesh>
        </group>
        <ZSE_InteractiveObject id="tube_a" name="Tube A" position={[-0.38, 1.98, -0.27]} geometry={<cylinderGeometry args={[0.12, 0.12, 0.42, 20]} />} material={<meshStandardMaterial color="#e86f55" />} onInteract={() => setIsReady(false)} />
        <ZSE_InteractiveObject id="tube_b" name="Tube B" position={[0.38, 1.98, -0.27]} geometry={<cylinderGeometry args={[0.12, 0.12, 0.42, 20]} />} material={<meshStandardMaterial color="#5c9ed8" />} onInteract={() => setIsReady(false)} />
        <ZSE_InteractiveObject id="centrifuge_lid" name="Centrifuge lid" position={[0, 1.92, 0.72]} geometry={<boxGeometry args={[1.1, 0.14, 0.18]} />} material={<meshStandardMaterial color="#89a49f" />} onInteract={() => setLidOpen((open) => !open)} />
        <ZSE_InteractiveObject id="start_button" name="Start button" position={[1.75, 1.02, -0.45]} geometry={<cylinderGeometry args={[0.2, 0.2, 0.1, 24]} />} material={<meshStandardMaterial color={isReady ? "#a3f1d3" : "#f27457"} emissive={isReady ? "#45c7a0" : "#a73728"} emissiveIntensity={0.8} />} onInteract={() => setIsReady(true)} />
        <ZSE_Label position={[1.75, 1.4, -0.45]}>{isReady ? "READY" : "START"}</ZSE_Label>
      </Physics>
      <OrbitControls enablePan={false} minDistance={4.5} maxDistance={9} maxPolarAngle={Math.PI / 2.05} target={[0, 1.15, -0.35]} enableDamping dampingFactor={0.08} />
    </Canvas>
  </div>;
}

