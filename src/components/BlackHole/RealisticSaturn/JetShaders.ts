// --- Relativistic Jet (Laser Beam) Shaders ---

export const jetVertexShader = `
varying vec2 vUv;
varying vec3 vPosition;

void main() {
  vUv = uv;
  vPosition = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const jetFragmentShader = `
precision mediump float;
varying vec2 vUv;
uniform float uTime;

uniform vec3 uColorStart; // Orange/Yellow (Near Black Hole)
uniform vec3 uColorMid;   // White/Pink
uniform vec3 uColorEnd;   // Purple/Violet (Far end)

// Noise functions
float hash(float n) { return fract(sin(n) * 43758.5453123); }
float noise(vec2 x) {
    vec2 p = floor(x);
    vec2 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n = p.x + p.y * 57.0;
    return mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
               mix(hash(n + 57.0), hash(n + 58.0), f.x), f.y);
}

float fbm(vec2 p) {
    float f = 0.0;
    f += 0.5000 * noise(p); p *= 2.02;
    f += 0.2500 * noise(p);
    return f;
}

void main() {
  // Map UVs so 0.0 is the far left and 1.0 is near the black hole
  
  float x = vUv.x; // Length of beam (0=Left, 1=Right/Source)
  float y = vUv.y - 0.5; // Center Y at 0
  
  float baseWidth = 0.028; 
  float funnel = pow(x, 3.5) * 0.2; 
  float currentWidth = baseWidth + funnel;
  float core = smoothstep(currentWidth, currentWidth * 0.2, abs(y));
  
  float flowSpeed = 1.0; 
  
  float trajectoryWidth = baseWidth + pow(x, 3.5) * 0.2;
  float normalizedY = y / (trajectoryWidth * 1.2); 
  
  vec2 noiseUV = vec2(x * 250.0 + uTime * flowSpeed, normalizedY * 50.0);
  
  float n = fbm(noiseUV);
  
  float particles = smoothstep(0.6, 0.75, n);
  
  vec3 color = uColorEnd;
  
  float warp = fbm(vec2(x * 5.0, y * 10.0 + uTime)) * 0.1;
  float xWarped = x + warp;
  
  color = mix(color, uColorMid, smoothstep(0.1, 0.5, xWarped));
  
  // Mix Start (Orange) at the source
  color = mix(color, uColorStart, smoothstep(0.6, 0.95, xWarped));
  
  float startFade = smoothstep(1.0, 0.9, x); 
  float tipFade = smoothstep(0.0, 0.15, x);
  
  float alphaFade = startFade * tipFade;
  
  float coneShape = smoothstep(currentWidth * 0.9, currentWidth * 0.1, abs(y));
  float coneIntensity = smoothstep(0.7, 1.0, x) * 1.5; 
  
   float coreFlare = pow(x, 6.0) * 0.36; 
   float currentCoreWidth = (baseWidth * 0.55) + coreFlare;
   float coneCore = smoothstep(currentCoreWidth, currentCoreWidth * 0.2, abs(y));
  
  // Intensity modulation along length
  coneCore *= smoothstep(0.6, 1.0, x);
  
  float glow = core * 0.7 + coneIntensity * 0.5; 
  // Boosted brightness and ensure they fade correctly at the tip
  // Constrain particles to the core shape so they don't appear floating outside
  // Also fade particles STRONGLY as they travel left (x approaches 0)
  // Two-stage fade: Fast initial drop (pow 8.0) then slow linear tail (0.15 * x)
  // This satisfies "dim faster closer to focal point" then "less aggressive"
  float particleFade = 0.4 + 0.6 * x; // Increased base visibility (0.4 min brightness)
  float particleMask = smoothstep(trajectoryWidth, trajectoryWidth * 0.5, abs(y));

  // Spatial fade so particles are brighter near the source and dimmer at the tip
  float particleLife = pow(x, 3.0);

  float particleBrightness = particles * particleMask * 5.0 * particleFade * particleLife;
  
  float finalAlpha = (glow + particleBrightness) * alphaFade;
  
  // Soften the vertical edges further to remove "rectangle" look
  float radialFade = 1.0 - pow(abs(y) / (currentWidth * 1.2), 2.0);
  finalAlpha *= smoothstep(0.0, 1.0, radialFade);
  
  // Hot white core line (Constant width)
  float centerLine = smoothstep(0.02, 0.0, abs(y));
  
  // Mix in the Bright Cone Color (White/Yellow)
  vec3 coneColor = mix(uColorStart, vec3(1.0, 0.9, 0.6), coneCore); 
  
  vec3 finalColor = mix(color, coneColor, coneCore * 0.9 + smoothstep(0.8, 1.0, x) * 0.3);
  finalColor += vec3(1.0) * centerLine;

  gl_FragColor = vec4(finalColor, finalAlpha);
} 
`;
