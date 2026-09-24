/**
 * ZSE_InteractiveObject - React component for interactive 3D objects
 * 
 * Capabilities:
 * - Highlight on hover
 * - Click / tap to interact
 * - Trigger custom events
 * - Optional drag support
 * - Raycasting from camera or pointer
 */

import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Mesh, Object3D } from "three";
import { ZSE_ObjectInteractor } from "./ZSE_ObjectInteractor";

export interface ZSE_InteractiveObjectProps {
  id: string;
  name: string;
  position: [number, number, number];
  geometry: React.ReactNode;
  material: React.ReactNode;
  draggable?: boolean;
  onInteract?: (objectId: string) => void;
  onHover?: (objectId: string) => void;
  onHoverExit?: (objectId: string) => void;
  children?: React.ReactNode;
}

export function ZSE_InteractiveObject({
  id,
  name,
  position,
  geometry,
  material,
  draggable = false,
  onInteract,
  onHover,
  onHoverExit,
  children,
}: ZSE_InteractiveObjectProps) {
  const meshRef = useRef<Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const { camera, raycaster, pointer } = useThree();

  // Register object on mount
  useEffect(() => {
    ZSE_ObjectInteractor.registerObject({
      id,
      name,
      position,
      interactive: true,
      draggable,
      description: name,
    });

    return () => {
      ZSE_ObjectInteractor.unregisterObject(id);
    };
  }, [id, name, position, draggable]);

  // Handle hover
  const handlePointerOver = () => {
    setIsHovered(true);
    ZSE_ObjectInteractor.onObjectHover(id);
    onHover?.(id);
  };

  const handlePointerOut = () => {
    setIsHovered(false);
    ZSE_ObjectInteractor.onObjectHoverExit(id);
    onHoverExit?.(id);
  };

  // Handle click
  const handleClick = () => {
    ZSE_ObjectInteractor.onObjectInteract(id);
    onInteract?.(id);
  };

  // Handle drag
  const handlePointerDown = () => {
    if (!draggable) return;
    setIsDragging(true);
    ZSE_ObjectInteractor.onDragStart(id);
  };

  const handlePointerUp = () => {
    if (!draggable) return;
    setIsDragging(false);
    if (meshRef.current) {
      ZSE_ObjectInteractor.onDragEnd(id, meshRef.current.position.toArray() as [number, number, number]);
    }
  };

  // Update material on hover
  useFrame(() => {
    if (meshRef.current && meshRef.current.material) {
      const material = meshRef.current.material as any;
      if (isHovered) {
        material.emissive?.setHex(0x444444);
      } else {
        material.emissive?.setHex(0x000000);
      }
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      castShadow
      receiveShadow
    >
      {geometry}
      {material}
      {children}
    </mesh>
  );
}
