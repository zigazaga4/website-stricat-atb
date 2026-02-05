'use client';

import createGlobe from 'cobe';
import { useEffect, useRef, useState } from 'react';

// Configuration for active countries (lat, lng)
// USA: 37.0902, -95.7129
// UK: 55.3781, -3.4360
// Canada: 56.1304, -106.3468
// Australia: -25.2744, 133.7751
// New Zealand: -40.9006, 174.8860
// India: 20.5937, 78.9629
// Singapore: 1.3521, 103.8198

export default function Globe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(400);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        setSize(containerWidth);
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    let phi = 0;

    if (!canvasRef.current || size === 0) return;

    const globe = createGlobe(canvasRef.current, {
      devicePixelRatio: 2,
      width: size * 2,
      height: size * 2,
      phi: 0,
      theta: 0,
      dark: 1,
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: 6,
      baseColor: [0.3, 0.3, 0.3],
      markerColor: [1.0, 0.3, 0.0], // Orange for active markers
      glowColor: [0.3, 0.1, 0.5], // Purple glow
      markers: [
        { location: [37.0902, -95.7129], size: 0.1 }, // USA
        { location: [55.3781, -3.4360], size: 0.08 }, // UK
        { location: [56.1304, -106.3468], size: 0.1 }, // Canada
        { location: [-25.2744, 133.7751], size: 0.1 }, // Australia
        { location: [-40.9006, 174.8860], size: 0.08 }, // New Zealand
        { location: [20.5937, 78.9629], size: 0.1 }, // India
        { location: [1.3521, 103.8198], size: 0.05 }, // Singapore
      ],
      onRender: (state) => {
        // Called on every animation frame.
        // `state` will be an empty object, return updated params.
        state.phi = phi;
        phi += 0.003;
      },
    });

    return () => {
      globe.destroy();
    };
  }, [size]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative overflow-hidden flex items-center justify-center"
    >
      <canvas
        ref={canvasRef}
        style={{
          width: size,
          height: size,
          maxWidth: '100%',
          maxHeight: '100%'
        }}
      />
    </div>
  );
}
