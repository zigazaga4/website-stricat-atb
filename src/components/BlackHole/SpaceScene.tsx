"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useState, useEffect } from "react";
import BlackHole from "./RealisticSaturn/BlackHole";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { HalfFloatType } from "three";

export default function SpaceScene() {
  const [shouldHide, setShouldHide] = useState(false);
  const [isSafari, setIsSafari] = useState(false);

  useEffect(() => {
    // Detectăm Safari
    const safariCheck = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    setIsSafari(safariCheck);

    const checkIfPhonePortrait = () => {
      // Detectăm dacă e telefon (touch device cu ecran mic)
      const isPhone = navigator.maxTouchPoints > 0 &&
                      Math.min(window.innerWidth, window.innerHeight) < 500;

      // Detectăm orientarea folosind Screen Orientation API sau fallback
      const isLandscape = screen.orientation
        ? screen.orientation.type.includes('landscape')
        : window.matchMedia('(orientation: landscape)').matches;

      // Ascundem doar dacă e telefon ȘI e în portrait (drept)
      setShouldHide(isPhone && !isLandscape);
    };

    checkIfPhonePortrait();

    // Listener pentru resize
    window.addEventListener('resize', checkIfPhonePortrait);

    // Listener pentru schimbare orientare (Screen Orientation API)
    if (screen.orientation) {
      screen.orientation.addEventListener('change', checkIfPhonePortrait);
    }

    return () => {
      window.removeEventListener('resize', checkIfPhonePortrait);
      if (screen.orientation) {
        screen.orientation.removeEventListener('change', checkIfPhonePortrait);
      }
    };
  }, []);

  // Nu renderăm nimic dacă trebuie ascuns
  if (shouldHide) {
    return null;
  }

  // Poziția gaurii negre: mai jos pe Safari (1.7) vs normal (1.4)
  const blackHoleY = isSafari ? 1.7 : 1.4;

  return (
    <div
      className="absolute top-0 left-0 right-0 z-0 h-[200vh] w-full pointer-events-none"
    >
      <Canvas
        style={{ background: "transparent", pointerEvents: "none" }}
        camera={{ position: [0, 0, 8], fov: 45 }}
        gl={{
          antialias: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
          alpha: true
        }}
        dpr={[1, 1.5]}
      >
        <Suspense fallback={null}>
          <group position={[2.4, blackHoleY, 0]} rotation={[0, 0, 0]} scale={0.2}>
            <BlackHole />
          </group>

          <ambientLight intensity={0.2} />

          <EffectComposer frameBufferType={HalfFloatType} multisampling={0} enableNormalPass={false}>
            <Bloom luminanceThreshold={0.1} luminanceSmoothing={0.9} height={300} intensity={1.5} mipmapBlur />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
}
