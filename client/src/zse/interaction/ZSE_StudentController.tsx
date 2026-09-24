/**
 * ZSE_StudentController - Manages student movement and camera controls
 * 
 * Features:
 * - WASD / joystick movement
 * - Mouse/touch look controls
 * - Collision detection with environment
 * - Ability to approach and interact with objects
 */

import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3, Euler } from "three";
import { RigidBody } from "@react-three/rapier";
import { ZSE_EventBus } from "../core/ZSE_EventBus";

interface ZSE_StudentControllerProps {
  position?: [number, number, number];
  speed?: number;
  mouseSensitivity?: number;
  children?: React.ReactNode;
}

export function ZSE_StudentController({
  position = [0, 1.6, 0],
  speed = 0.1,
  mouseSensitivity = 0.003,
  children,
}: ZSE_StudentControllerProps) {
  const { camera } = useThree();
  const bodyRef = useRef<any>(null);
  const [keys, setKeys] = useState<Record<string, boolean>>({});
  const [eulerRotation, setEulerRotation] = useState(new Euler(0, 0, 0, "YXZ"));
  const [isPointerLocked, setIsPointerLocked] = useState(false);

  // Initialize camera position
  useEffect(() => {
    camera.position.set(position[0], position[1], position[2]);
  }, [camera, position]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (["w", "a", "s", "d", " "].includes(key)) {
        setKeys((prev) => ({ ...prev, [key]: true }));
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (["w", "a", "s", "d", " "].includes(key)) {
        setKeys((prev) => ({ ...prev, [key]: false }));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Handle pointer lock for mouse look
  useEffect(() => {
    const handlePointerLockChange = () => {
      setIsPointerLocked(!!document.pointerLockElement);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isPointerLocked) return;

      eulerRotation.setFromQuaternion(camera.quaternion);
      eulerRotation.order = "YXZ";

      eulerRotation.y -= e.movementX * mouseSensitivity;
      eulerRotation.x -= e.movementY * mouseSensitivity;

      // Clamp pitch
      eulerRotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, eulerRotation.x));

      camera.quaternion.setFromEuler(eulerRotation);
    };

    const handleClick = () => {
      document.body.requestPointerLock?.();
    };

    document.addEventListener("pointerlockchange", handlePointerLockChange);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("click", handleClick);

    return () => {
      document.removeEventListener("pointerlockchange", handlePointerLockChange);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("click", handleClick);
    };
  }, [camera, eulerRotation, mouseSensitivity, isPointerLocked]);

  // Update position based on keyboard input
  useFrame(() => {
    const direction = new Vector3();

    if (keys["w"]) direction.z -= 1;
    if (keys["s"]) direction.z += 1;
    if (keys["a"]) direction.x -= 1;
    if (keys["d"]) direction.x += 1;

    if (direction.length() > 0) {
      direction.normalize();

      // Apply camera rotation to movement direction
      const cameraDirection = new Vector3();
      camera.getWorldDirection(cameraDirection);
      const angle = Math.atan2(cameraDirection.x, cameraDirection.z);

      const rotatedX = direction.x * Math.cos(angle) - direction.z * Math.sin(angle);
      const rotatedZ = direction.x * Math.sin(angle) + direction.z * Math.cos(angle);

      // Update camera position
      camera.position.x += rotatedX * speed;
      camera.position.z += rotatedZ * speed;

      // Emit movement event
      ZSE_EventBus.emit("ZSE_STUDENT_MOVED", {
        position: camera.position.toArray(),
        direction: direction.toArray(),
        timestamp: Date.now(),
      });
    }

    // Jump (space key)
    if (keys[" "] && bodyRef.current) {
      bodyRef.current.applyImpulse({ x: 0, y: 5, z: 0 });
      setKeys((prev) => ({ ...prev, " ": false }));
    }
  });

  return (
    <RigidBody ref={bodyRef} position={position} type="dynamic" lockRotations>
      {children}
    </RigidBody>
  );
}
