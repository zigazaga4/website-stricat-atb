"use client";

import { useRef, useMemo } from "react";
import { useFrame, type RootState } from "@react-three/fiber";
import * as THREE from "three";
import { jetVertexShader, jetFragmentShader } from "./JetShaders";

export default function RelativisticJet() {
  const meshRef = useRef<THREE.Mesh>(null!);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    // Gradient: Yellow/Orange (Source) -> Pink/White (Mid) -> Purple (Tail)
    uColorStart: { value: new THREE.Color("#ffaa00") }, // Orange/Gold
    uColorMid: { value: new THREE.Color("#ffddff") },   // Pinkish White
    uColorEnd: { value: new THREE.Color("#8800ff") },   // Deep Purple
  }), []);

  useFrame((state: RootState) => {
    if (meshRef.current) {
      (meshRef.current.material as THREE.ShaderMaterial).uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    // Plane geometry stretched along X axis
    // Positioned to start at 0 and extend left (negative X)
    // -6 offset is half of length 12, so the right edge (Source) is at x=0
    <group position={[-6, 0, 0]} rotation={[0, 0, 0]}> 
         <mesh ref={meshRef}>
           {/* Width: 12 units long, Height: 4 units wide (to accommodate funnel) */}
           <planeGeometry args={[12, 4, 64, 16]} />
           <shaderMaterial
             vertexShader={jetVertexShader}
             fragmentShader={jetFragmentShader}
           uniforms={uniforms}
           transparent
           side={THREE.DoubleSide}
           blending={THREE.AdditiveBlending}
           depthWrite={false}
         />
       </mesh>
    </group>
  );
}
