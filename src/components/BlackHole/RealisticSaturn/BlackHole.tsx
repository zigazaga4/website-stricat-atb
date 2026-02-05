"use client";

import { useRef, useMemo } from "react";
import { useFrame, type RootState } from "@react-three/fiber";
import * as THREE from "three";
import { diskVertexShader, diskFragmentShader, horizonVertexShader, horizonFragmentShader } from "./BlackHoleShaders";
import RelativisticJet from "./RelativisticJet";

export default function BlackHole() {
  const diskRef = useRef<THREE.Mesh>(null!);
  const innerRingRef = useRef<THREE.Mesh>(null!);
  const horizonRef = useRef<THREE.Mesh>(null!);
  
  const diskUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColorInner: { value: new THREE.Color("#2a0a4d") },  // Deep Violet (Fade out)
    uColorBright: { value: new THREE.Color("#fff0ff") }, // White/Pink (Core Brightness)
    uColorMid: { value: new THREE.Color("#6366f1") },    // Magenta/Purple (Main Body)
    uColorOuter: { value: new THREE.Color("#ff4d00") },  // Orange/Red (Outer Edge)
  }), []);

  // Simplified uniforms for the inner particle ring (White/Gold)
  const innerRingUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColorInner: { value: new THREE.Color("#ffffff") },
    uColorBright: { value: new THREE.Color("#ffddaa") },
    uColorMid: { value: new THREE.Color("#ffaa00") },
    uColorOuter: { value: new THREE.Color("#ff8800") },
  }), []);

  const horizonUniforms = useMemo(() => ({
    uColorHalo: { value: new THREE.Color("#aa00ff") },
    uTime: { value: 0 },
  }), []);

  useFrame((state: RootState) => {
    const time = state.clock.getElapsedTime();
    if (diskRef.current) {
      (diskRef.current.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
    }
    if (innerRingRef.current) {
      (innerRingRef.current.material as THREE.ShaderMaterial).uniforms.uTime.value = time * 2.0; // Faster spin for inner ring
    }
    if (horizonRef.current) {
      (horizonRef.current.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
    }
  });

  return (
    <group scale={2.1}>
      <group rotation={[0, 0, (4 * Math.PI) / 180]}>
        <group rotation={[0, -Math.PI / 2, 0]}>
          <mesh ref={horizonRef}>
            <sphereGeometry args={[1, 48, 48]} />
            <shaderMaterial 
              vertexShader={horizonVertexShader} 
              fragmentShader={horizonFragmentShader} 
              uniforms={horizonUniforms}
            />
          </mesh>

          {/* Accretion Disk */}
          <mesh ref={diskRef}>
            <ringGeometry args={[1.2, 3.5, 64]} />
            <shaderMaterial 
              vertexShader={diskVertexShader} 
              fragmentShader={diskFragmentShader} 
              uniforms={diskUniforms} 
              transparent 
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>

      {/* Inner Particle Ring (Source of Jet) - Parallel to Screen */}
      {/* Moved outside the rotated group to face camera directly */}
      {/* Rotated Y=-0.5 to face the camera dead-on from its offset position (Corrected direction) */}
      <mesh ref={innerRingRef} rotation={[0, 0, 0]}>
         <ringGeometry args={[1.01, 1.15, 32]} />
         <shaderMaterial 
           vertexShader={diskVertexShader} 
           fragmentShader={diskFragmentShader} 
           uniforms={innerRingUniforms} 
           transparent 
           side={THREE.DoubleSide}
           blending={THREE.AdditiveBlending}
           depthWrite={false}
         />
      </mesh>

      {/* Relativistic Jet (Laser Beam) - Independent Rotation */}
      {/* Positioned at the origin (center of black hole) but pointing straight Left (-X) */}
      <group position={[0, 0, 0]}>
         <RelativisticJet />
      </group>

    </group>
  );
}
