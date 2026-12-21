precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform vec3 u_base;
uniform vec3 u_low;
uniform vec3 u_mid;
uniform vec3 u_hi;

// Smooth 2D value noise (grid-artifact free).
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(u_res, vec2(1.0));
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (uv * 2.0 - 1.0) * vec2(aspect, 1.0);

  // Align shader origin with KineticField reticle (desktop 0.70, 0.44 from top = 0.56 from bottom).
  vec2 m = (u_mouse * 2.0 - 1.0) * vec2(aspect, 1.0);
  float compact = step(u_res.x / max(u_res.y, 1.0), 0.95);
  vec2 hubUv = mix(vec2(0.70, 0.56), vec2(0.78, 0.70), compact);
  vec2 hub = (hubUv * 2.0 - 1.0) * vec2(aspect, 1.0) + (m - vec2(0.0)) * 0.045;

  float t = u_time * 0.12;
  vec2 dp = p - hub;
  float dist = length(dp);

  // Subtle slow swirl around the local hub origin.
  float swirl = exp(-dist * 0.85) * 0.42;
  float cs = cos(swirl + t * 0.18);
  float sn = sin(swirl + t * 0.18);
  vec2 sp = mat2(cs, -sn, sn, cs) * dp;

  // Double domain-warped FBM for silk light ribbons instead of flat fog.
  vec2 q = vec2(
    fbm(sp * 1.12 + vec2(t * 0.75, -t * 0.42)),
    fbm(sp * 1.12 + vec2(-t * 0.58 + 3.4, t * 0.35 + 1.9))
  );
  vec2 r = vec2(
    fbm(sp * 1.35 + 1.35 * q + vec2(1.7 + t * 0.28, 9.2 - t * 0.19)),
    fbm(sp * 1.35 + 1.35 * q + vec2(8.3 - t * 0.22, 2.8 + t * 0.31))
  );
  float f = fbm(sp * 1.2 + 1.15 * r);

  // Sharp caustic ridge filaments layered over broad ambient glow.
  float ridge = 1.0 - abs(f * 2.0 - 1.0);
  float filament = pow(clamp(ridge, 0.0, 1.0), 3.6);
  float fineSilk = pow(clamp(1.0 - abs(r.x * 2.0 - 1.0), 0.0, 1.0), 5.0);

  // Radial envelopes centered on the hub and subtle cursor aura.
  float aura = exp(-dist * dist * 0.78);
  float core = exp(-dist * dist * 3.8);
  float cursorGlow = exp(-dot(p - m, p - m) * 2.2);

  // Subtle concentric telemetry wave expanding outward from the hub.
  float wavePhase = fract(u_time * 0.16);
  float waveR = wavePhase * 1.55;
  float wave = exp(-pow((dist - waveR) * 14.0, 2.0)) * (1.0 - wavePhase) * 0.22;

  // Compose deep velvety obsidian with restrained glowing ribbons and warm ivory glints.
  vec3 col = u_base;
  col = mix(col, u_low, clamp(smoothstep(0.30, 0.88, f) * (aura * 0.80 + 0.06), 0.0, 1.0));
  col += u_mid * (filament * aura * 0.36 + wave * 0.42);
  col += u_hi * (fineSilk * aura * 0.16 + core * 0.05 + filament * core * 0.10);
  col += u_mid * cursorGlow * 0.08;
  col += u_hi * cursorGlow * 0.025;

  // Keep headline zone (including "EXECUTES.") deep, crisp, and high-contrast.
  float textProtect = smoothstep(-aspect * 0.45, aspect * 0.52, p.x);
  vec3 calmBase = u_base + u_mid * cursorGlow * 0.035;
  col = mix(calmBase, col, 0.18 + 0.82 * textProtect);

  // Subtle vignette anchoring edges into obsidian.
  float vig = 1.0 - smoothstep(0.85, 2.15, length(p * vec2(0.75, 0.95)));
  col = mix(u_base, col, 0.72 + 0.28 * vig);

  // Subtle blue-noise-like dither to eliminate 8-bit dark gradient banding.
  float grain = (hash(gl_FragCoord.xy + fract(u_time * 13.7) * 97.0) - 0.5) * 0.014;
  col += grain;

  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
}
