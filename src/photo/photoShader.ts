const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform sampler2D uImage;
uniform vec2 uOutputSize;
uniform vec2 uTextureSize;
uniform mat3 uMatrix;
uniform vec4 uOutside;
uniform float uPixelRadius;
uniform float uBrightness;
uniform float uContrast;
uniform float uHighlights;
uniform float uShadows;
uniform float uWhites;
uniform float uBlacks;
uniform float uSaturation;
uniform float uVibrance;
uniform float uTemperature;
uniform float uTint;
uniform float uSharpness;
uniform float uClarity;
uniform float uBlur;
uniform float uVignette;
uniform float uGrain;

out vec4 outColor;

const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
const float TAU = 6.2831853;
const int RING_TAPS = 8;

float luma(vec3 color) {
  return dot(color, LUMA);
}

float hash(vec2 point) {
  vec3 p = fract(vec3(point.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

vec3 average(vec2 uv, float radius) {
  float lod = log2(max(radius * 0.5, 1.0));
  vec2 texel = radius / uTextureSize;
  vec3 sum = textureLod(uImage, uv, lod).rgb;
  for (int index = 0; index < RING_TAPS; index++) {
    float angle = float(index) * TAU / float(RING_TAPS);
    sum += textureLod(uImage, uv + vec2(cos(angle), sin(angle)) * texel, lod).rgb;
  }
  return sum / float(RING_TAPS + 1);
}

vec3 applyLight(vec3 color) {
  color = pow(max(color, 0.0), vec3(exp2(-uBrightness * 0.9)));
  float contrast = uContrast >= 0.0 ? 1.0 + uContrast : 1.0 + uContrast * 0.7;
  color = (color - 0.5) * contrast + 0.5;
  float level = clamp(luma(color), 0.0, 1.0);
  float shadowMask = (1.0 - level) * (1.0 - level);
  float highlightMask = level * level;
  color += uShadows * 0.32 * shadowMask + uHighlights * 0.32 * highlightMask;
  float blackPoint = -uBlacks * 0.12;
  float whitePoint = 1.0 - uWhites * 0.15;
  return (color - blackPoint) / (whitePoint - blackPoint);
}

vec3 applyColor(vec3 color) {
  color *= vec3(1.0 + uTemperature * 0.12, 1.0 - uTint * 0.1, 1.0 - uTemperature * 0.12);
  float level = luma(color);
  color = mix(vec3(level), color, 1.0 + uSaturation);
  float chroma = max(color.r, max(color.g, color.b)) - min(color.r, min(color.g, color.b));
  return mix(vec3(level), color, 1.0 + uVibrance * (1.0 - clamp(chroma, 0.0, 1.0)));
}

vec3 applyVignette(vec3 color, vec2 uv) {
  float distanceToCenter = length((uv - 0.5) * vec2(1.0, uOutputSize.y / uOutputSize.x)) * 1.6;
  float mask = smoothstep(0.35, 1.05, distanceToCenter);
  if (uVignette >= 0.0) return color * (1.0 - uVignette * 0.85 * mask);
  return mix(color, vec3(1.0), -uVignette * 0.7 * mask);
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / uOutputSize.x, 1.0 - gl_FragCoord.y / uOutputSize.y);
  vec2 source = (uMatrix * vec3(uv, 1.0)).xy;
  if (any(lessThan(source, vec2(0.0))) || any(greaterThan(source, vec2(1.0)))) {
    outColor = uOutside;
    return;
  }

  float pixelRadius = max(uPixelRadius, 1.0);
  float longSide = max(uTextureSize.x, uTextureSize.y);
  vec3 color = textureLod(uImage, source, log2(pixelRadius)).rgb;

  if (uBlur > 0.0) color = average(source, max(uBlur * longSide * 0.025, pixelRadius));
  if (uSharpness != 0.0) color += (color - average(source, pixelRadius * 1.5)) * uSharpness * 1.6;
  if (uClarity != 0.0) {
    float midtones = 1.0 - pow(abs(luma(color) * 2.0 - 1.0), 2.0);
    color += (color - average(source, longSide * 0.03)) * uClarity * 0.9 * midtones;
  }

  color = applyLight(color);
  color = applyColor(color);
  color = applyVignette(color, uv);
  if (uGrain > 0.0) color += (hash(gl_FragCoord.xy) - 0.5) * uGrain * 0.22;

  outColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

export { FRAGMENT_SHADER, VERTEX_SHADER };
