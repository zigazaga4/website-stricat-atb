// --- Black Hole Shaders ---

export const diskVertexShader = `
varying vec2 vUv;
varying vec3 vWorldPosition;
void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPos.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const diskFragmentShader = `
precision mediump float;
varying vec2 vUv;
uniform float uTime;
uniform vec3 uColorInner;  // Inner Edge (Violet/Deep Purple)
uniform vec3 uColorBright; // Bright Core (White/Pink)
uniform vec3 uColorMid;    // Main Body (Magenta)
uniform vec3 uColorOuter;  // Outer Edge (Orange/Red)

// 3D Noise function for seamless wrapping
float hash(float n) { return fract(sin(n) * 43758.5453123); }
float noise(vec3 x) {
    vec3 p = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n = p.x + p.y * 57.0 + p.z * 113.0;
    return mix(mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
                   mix(hash(n + 57.0), hash(n + 58.0), f.x), f.y),
               mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
                   mix(hash(n + 170.0), hash(n + 171.0), f.x), f.y), f.z);
}

float fbm(vec3 p) {
    float f = 0.0;
    f += 0.5000 * noise(p); p *= 2.02;
    f += 0.2500 * noise(p);
    return f;
}

void main() {
  // Center UVs
  vec2 uv = vUv - 0.5;
  float r = length(uv) * 2.0; // r ranges from ~0.0 to 1.0+
  float a = atan(uv.y, uv.x);
  
  float alpha = smoothstep(0.38, 0.42, r) * smoothstep(1.0, 0.95, r);

  // Swirling effect with SEAMLESS mapping
  float swirlSpeed = 0.1;
  float angleOffset = 15.0 * (1.0 - r) + uTime * swirlSpeed;
  float finalAngle = a + angleOffset;
  
  vec3 noiseCoord = vec3(cos(finalAngle) * r * 8.0, sin(finalAngle) * r * 8.0, r * 15.0 + uTime * 0.1);
  
  // Noise pattern (Enhanced detail)
  float n = fbm(noiseCoord);
  
  vec3 baseColor = vec3(0.0);
  
  if (r < 0.48) {
     float t = smoothstep(0.38, 0.48, r);
     baseColor = mix(uColorInner, uColorBright, t);
  } else if (r < 0.6) {
     float t = smoothstep(0.48, 0.6, r);
     baseColor = mix(uColorBright, uColorMid, t);
  } else if (r < 0.85) {
     float t = smoothstep(0.6, 0.85, r);
     baseColor = mix(uColorMid, uColorOuter, t);
  } else {
     float t = smoothstep(0.85, 1.0, r);
     baseColor = mix(uColorOuter, uColorOuter, t);
  }

  float arcWave = sin(a * 10.0 + r * 15.0 + uTime * 0.6);
  float arcMask = smoothstep(-0.2, 0.6, arcWave);
  float variationMix = clamp(0.25 + 0.75 * (n * 0.6 + arcMask * 0.4), 0.0, 1.0);

  vec3 innerMix = mix(uColorInner, uColorBright, clamp((1.0 - r) * 2.0, 0.0, 1.0));
  vec3 midMix = mix(uColorBright, uColorMid, clamp(r * 1.3, 0.0, 1.0));
  vec3 outerMix = mix(uColorMid, uColorOuter, clamp((r - 0.4) * 1.4, 0.0, 1.0));

  vec3 paletteA = mix(innerMix, midMix, smoothstep(0.4, 0.8, r));
  vec3 paletteB = mix(midMix, outerMix, smoothstep(0.5, 1.0, r));

  vec3 bandColor = mix(paletteA, paletteB, 0.5 + 0.5 * sin(a * 6.0 + uTime * 0.25));
  vec3 color = mix(baseColor, bandColor, variationMix * 0.7);
  
  float ringDetail = sin(r * 260.0) * 0.18 + sin(r * 110.0) * 0.12;
  float innerRingMask = smoothstep(0.42, 0.55, r) * (1.0 - smoothstep(0.55, 0.7, r));
  float outerRingMask = 1.0 - innerRingMask;
  color += ringDetail * (0.38 * innerRingMask + 0.18 * outerRingMask);

  float intensity = 0.6 + 1.4 * n;
  float innerBoost = smoothstep(0.4, 0.55, r) * (1.0 - smoothstep(0.55, 0.7, r));
  intensity += 0.4 * innerBoost;
  
  gl_FragColor = vec4(color * intensity, alpha * intensity);
}
`;

export const horizonVertexShader = `
varying vec3 vNormal;
varying vec3 vViewPosition;
void main() {
  vNormal = normalize(normalMatrix * normal);
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vViewPosition = -mvPosition.xyz;
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const horizonFragmentShader = `
varying vec3 vNormal;
varying vec3 vViewPosition;
uniform vec3 uColorHalo;
uniform float uTime;

void main() {
  vec3 n = normalize(vNormal);
  vec3 viewDir = normalize(vViewPosition);
  float dotNV = dot(n, viewDir);
  float fresnel = pow(1.0 - abs(dotNV), 5.0);

  vec3 color = vec3(0.0);
  float rim = smoothstep(0.0, 0.2, fresnel);
  color += uColorHalo * rim * 1.5;

  float theta = acos(clamp(n.y, -1.0, 1.0));
  float phi = atan(n.z, n.x);
  float t = uTime * 0.5;

  float curvature = pow(abs(sin(phi * 3.0)), 1.5);

  float base1 = 1.15 + 0.12 * curvature;
  float base2 = 1.4 + 0.09 * curvature;
  float base3 = 1.7 + 0.06 * curvature;

  float d1 = theta - (base1 + 0.12 * sin(phi * 3.5 + t));
  float d2 = theta - (base2 + 0.1 * sin(phi * 3.8 + t + 2.1));
  float d3 = theta - (base3 + 0.08 * sin(phi * 4.1 + t + 4.2));

  float band1 = exp(-80.0 * d1 * d1);
  float band2 = exp(-80.0 * d2 * d2);
  float band3 = exp(-80.0 * d3 * d3);

  float tentacles = (band1 + band2 + band3) * fresnel;
  color += uColorHalo * tentacles * 2.4;

  gl_FragColor = vec4(color * 0.6, 1.0);
}
`;
