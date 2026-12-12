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
uniform sampler2D uCurves;
uniform float uHslCenters[8];
uniform float uHslHue[8];
uniform float uHslSaturation[8];
uniform float uHslLuminance[8];
uniform vec3 uHighlightTint;
uniform vec3 uShadowTint;
uniform float uToningBalance;
uniform vec3 uDuotoneShadow;
uniform vec3 uDuotoneHighlight;
uniform float uDuotoneStrength;
uniform vec3 uOverlayColor;
uniform float uOverlayOpacity;
uniform vec4 uCrop;
uniform vec2 uViewSize;
uniform int uRegionCount;
uniform vec4 uRegions[6];
uniform vec4 uRegionParams[6];
uniform int uMaskCount;
uniform vec4 uMaskGeometry[4];
uniform vec4 uMaskParams[4];
uniform vec4 uMaskLight[4];
uniform vec4 uMaskColor[4];
uniform int uMaskShown;
uniform sampler2D uMaskBrush;
uniform vec3 uGradeTint[3];
uniform vec3 uGradeLuminance;
uniform float uGradeBlending;
uniform float uGradeBalance;
uniform int uSelectiveCount;
uniform vec4 uSelectiveTarget[4];
uniform vec4 uSelectiveAmount[4];
uniform vec3 uSkin;
uniform highp sampler3D uLut;
uniform float uLutStrength;
uniform float uLutSize;
uniform mat3 uPerspective;
uniform int uSpotCount;
uniform vec4 uSpots[24];
uniform vec2 uSpotParams[24];
uniform float uSmoothing;
uniform float uSmoothPerson;
uniform sampler2D uPerson;
uniform int uFxFocusMode;
uniform vec4 uFxFocusArea;
uniform vec3 uFxTilt;
uniform float uFxBlur;
uniform float uFxBokeh;
uniform float uFxAberration;
uniform float uFxGlitch;
uniform float uFxGlitchSeed;
uniform float uFxHalftone;
uniform float uFxHalftoneSize;
uniform vec3 uFxLeakColor;
uniform float uFxLeakStrength;
uniform float uFxLeakAngle;
uniform float uFxDust;
uniform float uFxScratches;

out vec4 outColor;

const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
const float TAU = 6.2831853;
const int RING_TAPS = 8;
const int HSL_COUNT = 8;
const float HUE_SHIFT = 30.0 / 360.0;
const float LUT_SCALE = 255.0 / 256.0;
const float LUT_OFFSET = 0.5 / 256.0;
const int MAX_REGIONS = 6;
const int MAX_SPOTS = 24;
const int SPOT_RING_TAPS = 8;
const float REGION_FEATHER = 0.08;
const int MAX_MASKS = 4;
const vec3 MASK_TINT = vec3(0.784, 1.0, 0.239);
const float MASK_TINT_OPACITY = 0.55;
const int MAX_SELECTIVE = 4;
const float SKIN_HUE = 25.0 / 360.0;
const float SKIN_RANGE = 30.0 / 360.0;
const float SKIN_SHIFT = 10.0 / 360.0;
const int BOKEH_TAPS = 40;
const float GOLDEN_ANGLE = 2.39996;
const float BASE_WIDTH = 1080.0;
const vec3 HALFTONE_INK = vec3(0.039, 0.039, 0.043);
const vec3 HALFTONE_PAPER = vec3(0.929, 0.922, 0.902);
const mat2 HALFTONE_ROTATION = mat2(0.7071, -0.7071, 0.7071, 0.7071);

float luma(vec3 color) {
  return dot(color, LUMA);
}

float hash(vec2 point) {
  vec3 p = fract(vec3(point.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

vec3 straight(vec4 color) {
  return color.rgb / max(color.a, 1e-4);
}

vec4 average(vec2 uv, float radius) {
  float lod = log2(max(radius * 0.5, 1.0));
  vec2 texel = radius / uTextureSize;
  vec4 sum = textureLod(uImage, uv, lod);
  for (int index = 0; index < RING_TAPS; index++) {
    float angle = float(index) * TAU / float(RING_TAPS);
    sum += textureLod(uImage, uv + vec2(cos(angle), sin(angle)) * texel, lod);
  }
  return sum / float(RING_TAPS + 1);
}

vec4 averageWide(vec2 uv, float radius) {
  float lod = log2(max(radius * 0.9, 1.0));
  vec4 sum = textureLod(uImage, uv, lod);
  for (int index = 0; index < RING_TAPS; index++) {
    float angle = float(index) * TAU / float(RING_TAPS);
    vec2 direction = vec2(cos(angle), sin(angle)) * radius / uTextureSize;
    sum += textureLod(uImage, uv + direction, lod);
    sum += textureLod(uImage, uv + direction * 0.5, lod);
  }
  return sum / float(RING_TAPS * 2 + 1);
}

float regionWeight(vec2 point, vec4 rect, vec4 params) {
  vec2 local = (point - rect.xy) / max(rect.zw, vec2(1e-4));
  float distanceToEdge = params.y > 0.5
    ? length(local - 0.5) * 2.0
    : max(abs(local.x - 0.5), abs(local.y - 0.5)) * 2.0;
  if (params.x < 0.5) return distanceToEdge <= 1.0 ? 1.0 : 0.0;
  return 1.0 - smoothstep(1.0 - REGION_FEATHER, 1.0, distanceToEdge);
}

vec2 unwarp(vec2 point) {
  vec3 warped = uPerspective * vec3(point, 1.0);
  return warped.xy / warped.z;
}

vec2 toSource(vec2 imagePoint) {
  return clamp((uMatrix * vec3((imagePoint - uCrop.xy) / uCrop.zw, 1.0)).xy, 0.0, 1.0);
}

vec3 ringAverage(vec2 center, float radius, float lod) {
  vec3 sum = vec3(0.0);
  for (int index = 0; index < SPOT_RING_TAPS; index++) {
    float angle = float(index) * TAU / float(SPOT_RING_TAPS);
    vec2 offset = vec2(cos(angle), sin(angle)) * radius * 1.15 * max(uViewSize.x, uViewSize.y) / uViewSize;
    sum += textureLod(uImage, toSource(center + offset), lod).rgb;
  }
  return sum / float(SPOT_RING_TAPS);
}

vec4 applySpots(vec4 base, vec2 point, float pixelRadius) {
  float longView = max(uViewSize.x, uViewSize.y);
  float texelsPerView = max(uTextureSize.x, uTextureSize.y) / longView;
  for (int index = 0; index < MAX_SPOTS; index++) {
    if (index >= uSpotCount) break;

    vec4 spot = uSpots[index];
    vec2 params = uSpotParams[index];
    float distanceToCenter = length((point - spot.xy) * uViewSize) / (params.x * longView);
    if (distanceToCenter >= 1.0) continue;

    vec4 replacement = textureLod(uImage, toSource(point + spot.zw - spot.xy), log2(pixelRadius));
    if (params.y < 0.5) {
      float lod = log2(max(params.x * longView * texelsPerView * 0.5, 1.0));
      replacement.rgb += ringAverage(spot.xy, params.x, lod) - ringAverage(spot.zw, params.x, lod);
    }
    base = mix(base, replacement, 1.0 - smoothstep(0.55, 1.0, distanceToCenter));
  }
  return base;
}

vec4 pixelate(vec2 point, float strength) {
  float longView = max(uViewSize.x, uViewSize.y);
  vec2 block = vec2(mix(0.012, 0.06, strength) * longView) / uViewSize;
  vec2 snapped = (floor(point / block) + 0.5) * block;
  vec2 source = toSource(unwarp(snapped));
  float texelsPerView = max(uTextureSize.x, uTextureSize.y) / longView;
  return textureLod(uImage, source, log2(max(block.x * uViewSize.x * texelsPerView, 1.0)));
}

vec4 applyRegions(vec4 color, vec2 point, vec2 source, float longSide) {
  for (int index = 0; index < MAX_REGIONS; index++) {
    if (index >= uRegionCount) break;

    vec4 params = uRegionParams[index];
    float weight = regionWeight(point, uRegions[index], params);
    if (weight <= 0.0) continue;

    vec4 hidden = params.x < 0.5 ? pixelate(point, params.z) : averageWide(source, mix(0.01, 0.05, params.z) * longSide);
    color = mix(color, hidden, weight);
  }
  return color;
}

float linearWeight(vec4 geometry, vec2 point) {
  vec2 delta = (geometry.zw - geometry.xy) * uViewSize;
  float along = dot((point - geometry.xy) * uViewSize, delta) / max(dot(delta, delta), 1e-4);
  return 1.0 - smoothstep(0.0, 1.0, along);
}

float radialWeight(vec4 geometry, float feather, vec2 point) {
  float distanceToCenter = length((point - geometry.xy) / max(geometry.zw, vec2(1e-4)));
  return 1.0 - smoothstep(1.0 - max(feather, 0.01), 1.0, distanceToCenter);
}

float brushWeight(float channel, vec2 point) {
  vec4 brush = texture(uMaskBrush, point);
  if (channel < 0.5) return brush.r;
  if (channel < 1.5) return brush.g;
  if (channel < 2.5) return brush.b;
  return brush.a;
}

float maskWeight(int index, vec2 point) {
  vec4 params = uMaskParams[index];
  float weight = params.x < 0.5
    ? linearWeight(uMaskGeometry[index], point)
    : params.x < 1.5 ? radialWeight(uMaskGeometry[index], params.y, point) : brushWeight(params.w, point);
  return params.z > 0.5 ? 1.0 - weight : weight;
}

vec3 applyLocal(vec3 color, vec4 light, vec4 tone, vec3 detail) {
  color = pow(max(color, 0.0), vec3(exp2(-light.x * 0.9)));
  float contrast = light.y >= 0.0 ? 1.0 + light.y : 1.0 + light.y * 0.7;
  color = (color - 0.5) * contrast + 0.5;
  float level = clamp(luma(color), 0.0, 1.0);
  color += light.w * 0.32 * (1.0 - level) * (1.0 - level) + light.z * 0.32 * level * level;
  color *= vec3(1.0 + tone.y * 0.12, 1.0 - tone.z * 0.1, 1.0 - tone.y * 0.12);
  float gray = luma(color);
  color = mix(vec3(gray), color, 1.0 + tone.x);
  float midtones = 1.0 - pow(abs(clamp(gray, 0.0, 1.0) * 2.0 - 1.0), 2.0);
  return color + detail * tone.w * 0.9 * midtones;
}

vec3 applyMasks(vec3 color, vec2 point, vec3 detail) {
  for (int index = 0; index < MAX_MASKS; index++) {
    if (index >= uMaskCount) break;

    float weight = maskWeight(index, point);
    if (weight <= 0.0) continue;

    color = mix(color, applyLocal(color, uMaskLight[index], uMaskColor[index], detail), weight);
  }
  return color;
}

vec2 glitchUv(vec2 uv) {
  float rows = 18.0 + mod(uFxGlitchSeed, 7.0) * 4.0;
  float row = floor(uv.y * rows);
  float isActive = step(1.0 - uFxGlitch * 0.55, hash(vec2(row, uFxGlitchSeed)));
  float shift = (hash(vec2(row * 1.7, uFxGlitchSeed + 3.0)) - 0.5) * 0.16 * uFxGlitch;
  return vec2(uv.x + shift * isActive, uv.y);
}

float focusAmount(vec2 point, vec2 uv) {
  if (uFxFocusMode == 2) return 0.0;

  if (uFxFocusMode == 0) {
    float distanceToCenter = length((point - uFxFocusArea.xy) / max(uFxFocusArea.zw, vec2(1e-4)));
    return 1.0 - smoothstep(1.0, 1.9, distanceToCenter);
  }

  vec2 aspect = uOutputSize / max(uOutputSize.x, uOutputSize.y);
  vec2 normal = vec2(-sin(uFxTilt.z), cos(uFxTilt.z));
  float distanceToBand = abs(dot((uv - vec2(0.5, uFxTilt.x)) * aspect, normal));
  float halfWidth = uFxTilt.y * 0.5 * aspect.y;
  return 1.0 - smoothstep(halfWidth, halfWidth * 2.5 + 0.04, distanceToBand);
}

vec4 bokeh(vec2 uv, float radius) {
  float lod = log2(max(radius * 0.45, 1.0));
  vec4 sum = vec4(0.0);
  float total = 0.0;
  for (int index = 0; index < BOKEH_TAPS; index++) {
    float share = sqrt((float(index) + 0.5) / float(BOKEH_TAPS));
    float angle = float(index) * GOLDEN_ANGLE;
    vec4 tap = textureLod(uImage, uv + vec2(cos(angle), sin(angle)) * share * radius / uTextureSize, lod);
    float weight = 1.0 + uFxBokeh * 6.0 * pow(clamp(luma(straight(tap)), 0.0, 1.0), 4.0);
    sum += tap * weight;
    total += weight;
  }
  return sum / total;
}

vec4 splitChannels(vec4 base, vec2 uv, float lod) {
  vec2 offset = (uv - 0.5) * uFxAberration * 0.03 + vec2(uFxGlitch * 0.012, 0.0);
  vec2 shifted = uFxGlitch > 0.0 ? glitchUv(uv) : uv;
  vec4 red = textureLod(uImage, toSource(unwarp(uCrop.xy + (shifted + offset) * uCrop.zw)), lod);
  vec4 blue = textureLod(uImage, toSource(unwarp(uCrop.xy + (shifted - offset) * uCrop.zw)), lod);
  return vec4(red.r, base.g, blue.b, base.a);
}

vec3 applyHalftone(vec3 color, vec2 uv) {
  float cell = max(uFxHalftoneSize / BASE_WIDTH * uOutputSize.x, 3.0);
  vec2 rotated = HALFTONE_ROTATION * (uv * uOutputSize);
  vec2 local = rotated - (floor(rotated / cell) + 0.5) * cell;
  float radius = sqrt(1.0 - clamp(luma(color), 0.0, 1.0)) * cell * 0.72;
  float inkDot = 1.0 - smoothstep(radius - 0.75, radius + 0.75, length(local));
  return mix(color, mix(HALFTONE_PAPER, HALFTONE_INK, inkDot), uFxHalftone);
}

vec3 applyLeak(vec3 color, vec2 uv) {
  vec2 aspect = vec2(1.0, uOutputSize.y / uOutputSize.x);
  vec2 direction = vec2(cos(uFxLeakAngle), sin(uFxLeakAngle));
  float near = length((uv - (0.5 + direction * 0.7)) * aspect);
  float far = length((uv - (0.5 + direction * 0.35)) * aspect);
  float glow = exp(-near * near * 4.0) + exp(-far * far * 9.0) * 0.35;
  vec3 leak = clamp(uFxLeakColor * glow * uFxLeakStrength, 0.0, 1.0);
  return 1.0 - (1.0 - clamp(color, 0.0, 1.0)) * (1.0 - leak);
}

vec3 applyFilmDamage(vec3 color, vec2 uv) {
  float scale = uOutputSize.x / BASE_WIDTH;
  vec2 pixel = uv * uOutputSize;
  float speckSize = 9.0 * scale;
  vec2 cell = floor(pixel / speckSize);
  float isSpeck = step(1.0 - uFxDust * 0.02, hash(cell + 7.3));
  float speckRadius = mix(0.12, 0.42, hash(cell + 2.9));
  float speck = isSpeck * (1.0 - smoothstep(speckRadius - 0.08, speckRadius, length(fract(pixel / speckSize) - 0.5)));
  color = mix(color, vec3(hash(cell + 1.7) > 0.5 ? 0.95 : 0.06), speck * 0.85);

  float column = floor(pixel.x / max(1.5 * scale, 1.0));
  float isScratch = step(1.0 - uFxScratches * 0.006, hash(vec2(column, 3.1)));
  float flicker = smoothstep(0.25, 0.75, hash(vec2(column, floor(pixel.y / (60.0 * scale)))));
  return mix(color, vec3(0.9), isScratch * flicker * 0.55);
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

vec3 applyCurves(vec3 color) {
  vec3 position = clamp(color, 0.0, 1.0) * LUT_SCALE + LUT_OFFSET;
  return vec3(
    texture(uCurves, vec2(position.r, 0.5)).r,
    texture(uCurves, vec2(position.g, 0.5)).g,
    texture(uCurves, vec2(position.b, 0.5)).b
  );
}

vec3 rgbToHsl(vec3 color) {
  float high = max(color.r, max(color.g, color.b));
  float low = min(color.r, min(color.g, color.b));
  float lightness = (high + low) * 0.5;
  float delta = high - low;
  if (delta < 1e-5) return vec3(0.0, 0.0, lightness);

  float saturation = lightness > 0.5 ? delta / (2.0 - high - low) : delta / (high + low);
  float hue = high == color.r
    ? (color.g - color.b) / delta + (color.g < color.b ? 6.0 : 0.0)
    : high == color.g ? (color.b - color.r) / delta + 2.0 : (color.r - color.g) / delta + 4.0;
  return vec3(hue / 6.0, saturation, lightness);
}

vec3 hslToRgb(vec3 hsl) {
  vec3 channels = clamp(abs(mod(hsl.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  float chroma = (1.0 - abs(2.0 * hsl.z - 1.0)) * hsl.y;
  return hsl.z + chroma * (channels - 0.5);
}

float circularDelta(float from, float to) {
  return fract(to - from + 0.5) - 0.5;
}

float hslWeight(float hue, int index) {
  float center = uHslCenters[index];
  float delta = circularDelta(center, hue);
  int neighbor = delta >= 0.0 ? (index + 1) % HSL_COUNT : (index + HSL_COUNT - 1) % HSL_COUNT;
  float span = abs(circularDelta(center, uHslCenters[neighbor]));
  return smoothstep(0.0, 1.0, 1.0 - min(abs(delta) / span, 1.0));
}

vec3 applyHsl(vec3 color) {
  vec3 hsl = rgbToHsl(clamp(color, 0.0, 1.0));
  if (hsl.y < 1e-4) return color;

  float shift = 0.0;
  float saturation = 0.0;
  float luminance = 0.0;
  for (int index = 0; index < HSL_COUNT; index++) {
    float weight = hslWeight(hsl.x, index);
    shift += weight * uHslHue[index];
    saturation += weight * uHslSaturation[index];
    luminance += weight * uHslLuminance[index];
  }
  float colorfulness = smoothstep(0.0, 0.25, hsl.y);
  hsl.x = fract(hsl.x + shift * HUE_SHIFT);
  hsl.y = clamp(hsl.y * (1.0 + saturation), 0.0, 1.0);
  hsl.z = clamp(hsl.z + luminance * 0.25 * colorfulness, 0.0, 1.0);
  return hslToRgb(hsl);
}

vec3 applySelective(vec3 color) {
  vec3 hsl = rgbToHsl(clamp(color, 0.0, 1.0));
  float colorfulness = smoothstep(0.04, 0.2, hsl.y);
  if (colorfulness <= 0.0) return color;

  vec3 shifted = hsl;
  for (int index = 0; index < MAX_SELECTIVE; index++) {
    if (index >= uSelectiveCount) break;

    vec4 target = uSelectiveTarget[index];
    float delta = abs(circularDelta(target.x, hsl.x));
    float weight = (1.0 - smoothstep(target.y * 0.5, target.y, delta)) * colorfulness;
    if (weight <= 0.0) continue;

    vec4 amount = uSelectiveAmount[index];
    shifted.x = fract(shifted.x + amount.x * HUE_SHIFT * weight);
    shifted.y = clamp(shifted.y * (1.0 + amount.y * weight), 0.0, 1.0);
    shifted.z = clamp(shifted.z + amount.z * 0.25 * weight, 0.0, 1.0);
  }
  return hslToRgb(shifted);
}

float skinWeight(vec3 hsl) {
  float hue = 1.0 - smoothstep(SKIN_RANGE * 0.5, SKIN_RANGE, abs(circularDelta(SKIN_HUE, hsl.x)));
  float saturation = smoothstep(0.08, 0.2, hsl.y) * (1.0 - smoothstep(0.75, 0.95, hsl.y));
  float lightness = smoothstep(0.1, 0.25, hsl.z) * (1.0 - smoothstep(0.85, 0.98, hsl.z));
  return hue * saturation * lightness;
}

vec3 applySkin(vec3 color) {
  vec3 hsl = rgbToHsl(clamp(color, 0.0, 1.0));
  float weight = skinWeight(hsl);
  if (weight <= 0.0) return color;

  float shift = circularDelta(hsl.x, SKIN_HUE) * uSkin.z + uSkin.x * SKIN_SHIFT;
  hsl.x = fract(hsl.x + shift * weight);
  hsl.y = clamp(hsl.y * (1.0 + uSkin.y * 0.6 * weight), 0.0, 1.0);
  return hslToRgb(hsl);
}

vec3 applyGrading(vec3 color) {
  float level = clamp(luma(color) + uGradeBalance * 0.25, 0.0, 1.0);
  float spread = mix(0.1, 0.45, uGradeBlending);
  float shadow = 1.0 - smoothstep(0.0, 0.25 + spread, level);
  float highlight = smoothstep(0.75 - spread, 1.0, level);
  float midtone = clamp(1.0 - abs(level - 0.5) / (0.15 + spread), 0.0, 1.0);
  color += uGradeTint[0] * shadow + uGradeTint[1] * midtone + uGradeTint[2] * highlight;
  return color + dot(uGradeLuminance, vec3(shadow, midtone, highlight)) * 0.25;
}

vec3 applyLut(vec3 color) {
  vec3 position = clamp(color, 0.0, 1.0) * ((uLutSize - 1.0) / uLutSize) + 0.5 / uLutSize;
  return mix(color, texture(uLut, position).rgb, uLutStrength);
}

vec3 applyToning(vec3 color) {
  float level = clamp(luma(color) + uToningBalance * 0.35, 0.0, 1.0);
  float highlight = smoothstep(0.35, 1.0, level);
  float shadow = 1.0 - smoothstep(0.0, 0.65, level);
  return color + uHighlightTint * highlight + uShadowTint * shadow;
}

vec3 applyDuotone(vec3 color) {
  if (uDuotoneStrength <= 0.0) return color;

  float level = smoothstep(0.0, 1.0, clamp(luma(color), 0.0, 1.0));
  return mix(color, mix(uDuotoneShadow, uDuotoneHighlight, level), uDuotoneStrength);
}

vec3 applyVignette(vec3 color, vec2 uv) {
  float distanceToCenter = length((uv - 0.5) * vec2(1.0, uOutputSize.y / uOutputSize.x)) * 1.6;
  float mask = smoothstep(0.35, 1.05, distanceToCenter);
  if (uVignette >= 0.0) return color * (1.0 - uVignette * 0.85 * mask);
  return mix(color, vec3(1.0), -uVignette * 0.7 * mask);
}

vec3 applySmoothing(vec3 color, vec2 source, float longSide) {
  float weight = skinWeight(rgbToHsl(clamp(color, 0.0, 1.0))) * uSmoothing;
  if (uSmoothPerson > 0.5) weight *= texture(uPerson, source).a;
  if (weight <= 0.0) return color;

  vec3 blurred = straight(average(source, longSide * 0.006));
  float edge = 1.0 - smoothstep(0.12, 0.32, length(color - blurred));
  return mix(color, blurred, weight * edge * 0.92);
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / uOutputSize.x, 1.0 - gl_FragCoord.y / uOutputSize.y);
  vec2 point = uCrop.xy + uv * uCrop.zw;
  vec2 imagePoint = unwarp(point);
  vec2 source = (uMatrix * vec3((imagePoint - uCrop.xy) / uCrop.zw, 1.0)).xy;
  if (any(lessThan(source, vec2(0.0))) || any(greaterThan(source, vec2(1.0)))) {
    outColor = uOutside;
    return;
  }

  if (uFxGlitch > 0.0) source = toSource(unwarp(uCrop.xy + glitchUv(uv) * uCrop.zw));
  float pixelRadius = max(uPixelRadius, 1.0);
  float longSide = max(uTextureSize.x, uTextureSize.y);
  vec4 base = textureLod(uImage, source, log2(pixelRadius));

  if (uBlur > 0.0) base = average(source, max(uBlur * longSide * 0.025, pixelRadius));
  float fxRadius = uFxBlur > 0.0 ? uFxBlur * (1.0 - focusAmount(point, uv)) * longSide * 0.025 : 0.0;
  if (fxRadius > pixelRadius) base = bokeh(source, fxRadius);
  if (uFxAberration > 0.0 || uFxGlitch > 0.0) {
    base = splitChannels(base, uv, log2(max(max(fxRadius, pixelRadius) * 0.5, 1.0)));
  }
  if (uSpotCount > 0) base = applySpots(base, imagePoint, pixelRadius);
  if (uRegionCount > 0) base = applyRegions(base, point, source, longSide);
  vec3 color = straight(base);
  if (uSmoothing > 0.0) color = applySmoothing(color, source, longSide);
  if (uSharpness != 0.0) color += (color - straight(average(source, pixelRadius * 1.5))) * uSharpness * 1.6;
  if (uClarity != 0.0) {
    float midtones = 1.0 - pow(abs(luma(color) * 2.0 - 1.0), 2.0);
    color += (color - straight(average(source, longSide * 0.03))) * uClarity * 0.9 * midtones;
  }

  vec3 detail = uMaskCount > 0 ? color - straight(average(source, longSide * 0.03)) : vec3(0.0);
  color = applyLight(color);
  if (uMaskCount > 0) color = applyMasks(color, point, detail);
  color = applyCurves(color);
  color = applyColor(color);
  color = applyHsl(color);
  if (uSelectiveCount > 0) color = applySelective(color);
  if (uSkin != vec3(0.0)) color = applySkin(color);
  color = applyToning(color);
  color = applyGrading(color);
  if (uLutStrength > 0.0) color = applyLut(color);
  color = applyDuotone(color);
  color = mix(color, uOverlayColor, uOverlayOpacity);
  color = applyVignette(color, uv);
  if (uFxHalftone > 0.0) color = applyHalftone(color, uv);
  if (uFxLeakStrength > 0.0) color = applyLeak(color, uv);
  if (uFxDust > 0.0 || uFxScratches > 0.0) color = applyFilmDamage(color, uv);
  if (uGrain > 0.0) color += (hash(gl_FragCoord.xy) - 0.5) * uGrain * 0.22;
  if (uMaskShown >= 0) color = mix(color, MASK_TINT, maskWeight(uMaskShown, point) * MASK_TINT_OPACITY);

  outColor = vec4(clamp(color, 0.0, 1.0), base.a);
}
`;

export { FRAGMENT_SHADER, VERTEX_SHADER };
