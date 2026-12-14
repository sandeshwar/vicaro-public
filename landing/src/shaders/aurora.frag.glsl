precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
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
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = uv * 2.0 - 1.0;
  p.x *= u_res.x / max(u_res.y, 1.0);

  float t = u_time * 0.14;
  vec2 m = (u_mouse * 2.0 - 1.0);
  m.x *= u_res.x / max(u_res.y, 1.0);

  vec2 q = vec2(fbm(p * 1.15 + vec2(t, t * 0.6)), fbm(p * 1.15 + vec2(-t * 0.7, 3.1)));
  float f = fbm(p * 1.35 + 1.45 * q + vec2(t * 0.45, -t * 0.35));

  vec2 center = vec2(0.45, 0.08) + m * 0.14;
  float radial = exp(-dot(p - center, p - center) * 0.72);
  float cursorGlow = exp(-dot(p - m, p - m) * 1.65) * 0.24;

  vec3 base = vec3(0.043, 0.039, 0.035);
  vec3 copper = vec3(0.36, 0.11, 0.06);
  vec3 ember = vec3(0.92, 0.29, 0.16);
  vec3 champagne = vec3(0.86, 0.75, 0.64);

  float ribbon = smoothstep(0.32, 0.86, f) * (radial * 0.92 + 0.14);
  float crest = smoothstep(0.62, 0.94, f) * (radial * 0.65 + cursorGlow);
  float glint = pow(clamp(f, 0.0, 1.0), 4.0) * radial * 0.22;

  vec3 col = base;
  col = mix(col, copper, clamp(ribbon * 0.95, 0.0, 1.0));
  col += ember * crest * 0.62;
  col += champagne * glint;
  col += ember * cursorGlow * 0.28;

  float leftMask = smoothstep(-1.15, 0.55, p.x);
  col = mix(base + ember * cursorGlow * 0.16, col, 0.38 + 0.62 * leftMask);

  float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.018;
  col += grain;

  gl_FragColor = vec4(col, 1.0);
}
