// The lake, drawn over the finished picture: it mirrors the far shore, shoals to turquoise, and freezes where winter stands.
export const LAKE = /* glsl */`
vec3 mirrored(vec3 P, vec3 R) {
  vec3 sky = skyFrom(P, R);
  float a = dot(R.xz, R.xz) + 1e-5, b = dot(P.xz, R.xz), c = dot(P.xz, P.xz) - 392.0 * 392.0, k = (-b + sqrt(max(0.0, b * b - a * c))) / a;
  vec4 q = uSeen * vec4(P + R * k, 1.0); if (q.w <= 0.0) return sky;
  vec2 uv = q.xy / q.w * 0.5 + 0.5, e = smoothstep(vec2(0.0), vec2(0.06), uv) * smoothstep(vec2(1.0), vec2(0.985, 0.94), uv);
  if (min(e.x, e.y) <= 0.0) return sky;
  float there = 1.0 / nearness(uv); if (there < q.w * 0.6) return sky;
  return mix(sky, textureLod(tColour, uv, 0.0).rgb, min(e.x, e.y));
}
vec3 lake(vec3 P, vec3 ray, float deepness, float far) {
  float turn = turnOf(P.xz), r = length(P.xz), winter = winterAt(turn, P.xz);
  vec3 lit = paint(turn, P_LIT), shallow = paint(turn, P_SHALLOW), deep = paint(turn, P_DEEP), D = normalize(ray);
  float middle = smoothstep(120.0, 24.0, r); deep = mix(deep, vec3(0.12, 0.36, 0.66), middle);
  // seen this low, a pixel is a few centimetres wide and some metres long: the ripples inside it are averaged, not left to sparkle
  vec2 away = normalize(D.xz) * far * 0.0014 * min(28.0, 1.0 / max(0.02, abs(D.y))), aside = normalize(vec2(-D.z, D.x)) * far * 0.0014;
  vec4 n1 = textureGrad(uGrain, P.xz * 0.017 + uTime * vec2(0.0035, 0.002), aside * 0.017, away * 0.017), n2 = textureGrad(uGrain, P.xz * vec2(0.055, 0.043) - uTime * vec2(0.004, 0.006), aside * vec2(0.055, 0.043), away * vec2(0.055, 0.043));
  vec2 slope = (n1.rg + n2.gr - 1.0) * mix(0.16, 0.05, smoothstep(40.0, 300.0, far));
  vec3 N = normalize(vec3(slope.x, 1.0, slope.y)), R = reflect(D, N); R.y = abs(R.y) + 0.004;
  float graze = pow(1.0 - max(0.0, dot(-D, vec3(0.0, 1.0, 0.0))), 2.6);
  vec3 col = mix(shallow, deep, smoothstep(0.15, 2.6, deepness + (n1.g - 0.5) * 0.6)) * mix(vec3(1.0), lit, 0.6);
  vec3 mirror = mirrored(P, R);
  col = mix(col, mirror * vec3(0.93, 0.97, 1.0), clamp(0.10 + graze * 0.82, 0.0, 0.86));
  // long quiet strokes of light, as a brush would lay them
  float stroke = textureLod(uGrain, vec2(P.x * 0.011 + P.z * 0.004, P.z * 0.05 - P.x * 0.012) + uTime * 0.0022, 0.0).r;
  col = mix(col, col * 1.10 + vec3(0.030, 0.045, 0.060), smoothstep(0.640, 0.665, stroke) * smoothstep(8.0, 60.0, far) * 0.8);
  float lap = 0.16 + 0.10 * sin(uTime * 0.9 + n1.r * 16.0);
  col = mix(col, vec3(1.0, 0.99, 0.95) * mix(vec3(1.0), lit, 0.7), smoothstep(lap + 0.05, lap, deepness) * 0.85);
  col = mix(col, vec3(1.0) * lit, smoothstep(0.025, 0.0, abs(deepness - lap * 2.6 - 0.06)) * 0.45);
  // ice
  float into = (turn > 0.5 ? turn - uWinter.x : uWinter.y - turn) + (textureLod(uGrain, P.xz * 0.012, 0.0).r - 0.5) * 0.02 - 0.02;
  float ice = smoothstep(0.0, 0.0012, into);
  if (ice > 0.0) {
    float crack = textureLod(uGrain, P.xz * 0.016, 0.0).b, crack2 = textureLod(uGrain, P.zx * 0.051 + 0.3, 0.0).b, drift = textureLod(uGrain, P.xz * vec2(0.012, 0.02) + 0.4, 0.0).r;
    vec3 glass = mix(vec3(0.60, 0.78, 0.98), vec3(0.80, 0.92, 1.0), smoothstep(0.42, 0.54, n1.r * 0.0 + drift)) * lit;
    glass = mix(glass, mirror, 0.10 + graze * 0.34);
    glass = mix(glass, vec3(1.0) * lit, smoothstep(0.075, 0.045, crack) * 0.9); glass = mix(glass, vec3(0.93, 0.97, 1.0) * lit, smoothstep(0.06, 0.03, crack2) * 0.45);
    glass = mix(glass, vec3(1.0, 1.0, 1.0) * lit, smoothstep(0.60, 0.63, drift));
    glass = mix(vec3(1.0) * lit, glass, smoothstep(0.0012, 0.0036, into));
    col = mix(col, glass, ice);
  }
  return mix(col, paint(turn, P_HORIZON), smoothstep(300.0, 1100.0, far) * 0.18);
}`;
