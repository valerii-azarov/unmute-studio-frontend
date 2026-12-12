import { photoBrushMaskUtils, type BrushTexture } from './photoBrushMaskUtils';
import { photoColorUniforms } from './photoColorUniforms';
import { photoCurveUtils } from './photoCurveUtils';
import { photoEditUtils } from './photoEditUtils';
import { photoEffectUniforms } from './photoEffectUniforms';
import { photoFilterUtils, type ResolvedEdits } from './photoFilterUtils';
import { ADJUSTMENT_MAX, ADJUSTMENTS } from './photoPresets';
import { photoFxUniforms } from './photoFxUniforms';
import { photoGeometryUtils } from './photoGeometryUtils';
import { photoGradeUniforms } from './photoGradeUniforms';
import type { LutTable } from './photoLutUtils';
import { photoMaskUniforms } from './photoMaskUniforms';
import { photoPersonMaskStore } from './photoPersonMaskStore';
import { photoRetouchUniforms } from './photoRetouchUniforms';
import { FRAGMENT_SHADER, VERTEX_SHADER } from './photoShader';
import type { AdjustmentKey, CropRect, PhotoEdits, PhotoSize } from './photoTypes';

type RenderOptions = {
  source: HTMLImageElement;
  edits: PhotoEdits;
  output: PhotoSize;
  target: HTMLCanvasElement;
  crop?: CropRect;
  isOriginal?: boolean;
  isFullSize?: boolean;
  shownMaskId?: string | null;
};

type CachedTexture = {
  texture: WebGLTexture;
  size: PhotoSize;
};

type Engine = {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  locations: Map<string, WebGLUniformLocation | null>;
  textures: Map<HTMLImageElement, CachedTexture>;
  curves: WebGLTexture;
  brush: WebGLTexture;
  uploadedBrush: BrushTexture | null;
  lut: WebGLTexture;
  uploadedLut: LutTable | null;
  person: WebGLTexture;
  uploadedPerson: HTMLCanvasElement | null;
};

const MAX_TEXTURE_SIDE = 2048;
const FULL_TEXTURE_SIDE = 4096;
const TEXTURE_CACHE_SIZE = 4;
const QUAD = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
const TRANSPARENT = [0, 0, 0, 0] as const;

let engine: Engine | null = null;
let isUnsupported = false;

const getUniformName = (key: AdjustmentKey) => `u${key[0].toUpperCase()}${key.slice(1)}`;

const compileShader = (gl: WebGL2RenderingContext, type: number, code: string) => {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Shader create failed');

  gl.shaderSource(shader, code);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
    throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader failed');
  return shader;
};

const createProgram = (gl: WebGL2RenderingContext) => {
  const program = gl.createProgram();
  gl.attachShader(program, compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Link failed');
  return program;
};

const bindQuad = (gl: WebGL2RenderingContext, program: WebGLProgram) => {
  const buffer = gl.createBuffer();
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
};

const createEngine = (): Engine | null => {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true });
  if (!gl) return null;

  const program = createProgram(gl);
  gl.useProgram(program);
  bindQuad(gl, program);
  const names = [
    'uImage',
    'uOutputSize',
    'uTextureSize',
    'uMatrix',
    'uOutside',
    'uPixelRadius',
    'uCurves',
    'uHslCenters',
    'uHslHue',
    'uHslSaturation',
    'uHslLuminance',
    'uHighlightTint',
    'uShadowTint',
    'uToningBalance',
    'uDuotoneShadow',
    'uDuotoneHighlight',
    'uDuotoneStrength',
    'uOverlayColor',
    'uOverlayOpacity',
    'uCrop',
    'uViewSize',
    'uRegionCount',
    'uRegions',
    'uRegionParams',
    'uMaskCount',
    'uMaskGeometry',
    'uMaskParams',
    'uMaskLight',
    'uMaskColor',
    'uMaskShown',
    'uMaskBrush',
    'uGradeTint',
    'uGradeLuminance',
    'uGradeBlending',
    'uGradeBalance',
    'uSelectiveCount',
    'uSelectiveTarget',
    'uSelectiveAmount',
    'uSkin',
    'uLut',
    'uLutStrength',
    'uLutSize',
    'uPerspective',
    'uSpotCount',
    'uSpots',
    'uSpotParams',
    'uSmoothing',
    'uSmoothPerson',
    'uPerson',
    'uFxFocusMode',
    'uFxFocusArea',
    'uFxTilt',
    'uFxBlur',
    'uFxBokeh',
    'uFxAberration',
    'uFxGlitch',
    'uFxGlitchSeed',
    'uFxHalftone',
    'uFxHalftoneSize',
    'uFxLeakColor',
    'uFxLeakStrength',
    'uFxLeakAngle',
    'uFxDust',
    'uFxScratches',
  ];
  const locations = new Map(
    [...names, ...ADJUSTMENTS.map(({ key }) => getUniformName(key))].map((name) => [
      name,
      gl.getUniformLocation(program, name),
    ]),
  );
  canvas.addEventListener('webglcontextlost', () => {
    engine = null;
  });
  return {
    gl,
    canvas,
    locations,
    textures: new Map(),
    curves: createLookupTexture(gl),
    brush: createLookupTexture(gl),
    uploadedBrush: null,
    lut: createLutTexture(gl),
    uploadedLut: null,
    person: createLookupTexture(gl),
    uploadedPerson: null,
  };
};

const createLookupTexture = (gl: WebGL2RenderingContext) => {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
};

const createLutTexture = (gl: WebGL2RenderingContext) => {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, texture);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA, 1, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  return texture;
};

const getEngine = () => {
  if (engine || isUnsupported) return engine;

  try {
    engine = createEngine();
  } catch (error) {
    console.error(error);
    engine = null;
  }
  isUnsupported = engine === null;
  return engine;
};

const getTextureSource = (source: HTMLImageElement, maxSide: number): { pixels: TexImageSource; size: PhotoSize } => {
  const width = source.naturalWidth;
  const height = source.naturalHeight;
  const factor = Math.min(1, maxSide / Math.max(width, height));
  if (factor === 1) return { pixels: source, size: { width, height } };

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * factor);
  canvas.height = Math.round(height * factor);
  canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height);
  return { pixels: canvas, size: { width: canvas.width, height: canvas.height } };
};

const createTexture = (gl: WebGL2RenderingContext, source: HTMLImageElement, maxSide: number): CachedTexture => {
  const { pixels, size } = getTextureSource(source, maxSide);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return { texture, size };
};

const uploadTexture = ({ gl, textures }: Engine, source: HTMLImageElement) => {
  const cached = textures.get(source);
  if (cached) {
    textures.delete(source);
    textures.set(source, cached);
    return cached;
  }

  const entry = createTexture(gl, source, MAX_TEXTURE_SIDE);
  textures.set(source, entry);
  if (textures.size > TEXTURE_CACHE_SIZE) {
    const [oldest, oldestEntry] = textures.entries().next().value ?? [];
    if (oldest && oldestEntry) {
      gl.deleteTexture(oldestEntry.texture);
      textures.delete(oldest);
    }
  }
  return entry;
};

const setUniforms = (current: Engine, texture: CachedTexture, options: RenderOptions, crop: CropRect) => {
  const { gl, locations } = current;
  const { source, edits, output } = options;
  const sourceSize = { width: source.naturalWidth, height: source.naturalHeight };
  const view = photoGeometryUtils.getViewSize(sourceSize, edits.quarterTurns);
  const texelsPerPixel = ((crop.width * view.width) / output.width) * (texture.size.width / sourceSize.width);
  const matrix = photoGeometryUtils.getSampleMatrix(sourceSize, edits, crop);

  gl.uniform1i(locations.get('uImage') ?? null, 0);
  gl.uniform2f(locations.get('uOutputSize') ?? null, output.width, output.height);
  gl.uniform2f(locations.get('uTextureSize') ?? null, texture.size.width, texture.size.height);
  gl.uniformMatrix3fv(locations.get('uMatrix') ?? null, false, photoGeometryUtils.toGlMatrix(matrix));
  gl.uniform4f(locations.get('uOutside') ?? null, ...TRANSPARENT);
  gl.uniform1f(locations.get('uPixelRadius') ?? null, texelsPerPixel);
  ADJUSTMENTS.forEach(({ key }) => {
    gl.uniform1f(locations.get(getUniformName(key)) ?? null, edits.adjustments[key] / ADJUSTMENT_MAX);
  });
  setEffectUniforms(current, edits, crop, view);
  setMaskUniforms(current, options, view);
};

const setEffectUniforms = ({ gl, locations }: Engine, edits: PhotoEdits, crop: CropRect, view: PhotoSize) => {
  const { duotone, overlay, regions, crop: cropValues } = photoEffectUniforms.getEffectUniforms(edits, crop);
  const location = (name: string) => locations.get(name) ?? null;

  gl.uniform3f(location('uDuotoneShadow'), ...duotone.shadow);
  gl.uniform3f(location('uDuotoneHighlight'), ...duotone.highlight);
  gl.uniform1f(location('uDuotoneStrength'), duotone.strength);
  gl.uniform3f(location('uOverlayColor'), ...overlay.color);
  gl.uniform1f(location('uOverlayOpacity'), overlay.opacity);
  gl.uniform4f(location('uCrop'), ...cropValues);
  gl.uniform2f(location('uViewSize'), view.width, view.height);
  gl.uniform1i(location('uRegionCount'), regions.count);
  gl.uniform4fv(location('uRegions'), regions.rects);
  gl.uniform4fv(location('uRegionParams'), regions.params);
};

const setColorUniforms = ({ gl, locations, curves }: Engine, resolved: ResolvedEdits) => {
  const uniforms = photoColorUniforms.getColorUniforms(resolved);
  const location = (name: string) => locations.get(name) ?? null;

  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, curves);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, photoCurveUtils.LUT_SIZE, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, uniforms.lut);
  gl.uniform1i(location('uCurves'), 1);
  gl.uniform1fv(location('uHslCenters'), uniforms.hslCenters);
  gl.uniform1fv(location('uHslHue'), uniforms.hslHue);
  gl.uniform1fv(location('uHslSaturation'), uniforms.hslSaturation);
  gl.uniform1fv(location('uHslLuminance'), uniforms.hslLuminance);
  gl.uniform3f(location('uHighlightTint'), ...uniforms.highlightTint);
  gl.uniform3f(location('uShadowTint'), ...uniforms.shadowTint);
  gl.uniform1f(location('uToningBalance'), uniforms.toningBalance);
};

const setMaskUniforms = (current: Engine, options: RenderOptions, view: PhotoSize) => {
  const { gl, locations } = current;
  const { masks } = options.edits;
  const shownIndex = masks.findIndex(({ id }) => id === options.shownMaskId);
  const uniforms = photoMaskUniforms.getMaskUniforms(masks, shownIndex);
  const brush = photoBrushMaskUtils.build(masks, view);
  const location = (name: string) => locations.get(name) ?? null;

  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, current.brush);
  if (current.uploadedBrush !== brush) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, brush.width, brush.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, brush.pixels);
    current.uploadedBrush = brush;
  }
  gl.uniform1i(location('uMaskBrush'), 2);
  gl.uniform1i(location('uMaskCount'), uniforms.count);
  gl.uniform4fv(location('uMaskGeometry'), uniforms.geometry);
  gl.uniform4fv(location('uMaskParams'), uniforms.params);
  gl.uniform4fv(location('uMaskLight'), uniforms.light);
  gl.uniform4fv(location('uMaskColor'), uniforms.color);
  gl.uniform1i(location('uMaskShown'), uniforms.shownIndex);
};

const uploadLut = (current: Engine, table: LutTable | null) => {
  const { gl } = current;
  gl.activeTexture(gl.TEXTURE3);
  gl.bindTexture(gl.TEXTURE_3D, current.lut);
  if (!table || current.uploadedLut === table) return;

  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGB8, table.size, table.size, table.size, 0, gl.RGB, gl.UNSIGNED_BYTE, table.data);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  current.uploadedLut = table;
};

const setGradeUniforms = (current: Engine, edits: PhotoEdits) => {
  const { gl, locations } = current;
  const { grading, selective, skin, lut } = photoGradeUniforms.getGradeUniforms(edits);
  const location = (name: string) => locations.get(name) ?? null;

  uploadLut(current, lut.table);
  gl.uniform1i(location('uLut'), 3);
  gl.uniform1f(location('uLutStrength'), lut.strength);
  gl.uniform1f(location('uLutSize'), lut.table?.size ?? 1);
  gl.uniform3fv(location('uGradeTint'), grading.tints);
  gl.uniform3fv(location('uGradeLuminance'), grading.luminance);
  gl.uniform1f(location('uGradeBlending'), grading.blending);
  gl.uniform1f(location('uGradeBalance'), grading.balance);
  gl.uniform1i(location('uSelectiveCount'), selective.count);
  gl.uniform4fv(location('uSelectiveTarget'), selective.targets);
  gl.uniform4fv(location('uSelectiveAmount'), selective.amounts);
  gl.uniform3fv(location('uSkin'), skin);
};

const setFxUniforms = ({ gl, locations }: Engine, edits: PhotoEdits) => {
  const fx = photoFxUniforms.getFxUniforms(edits.fx);
  const location = (name: string) => locations.get(name) ?? null;

  gl.uniform1i(location('uFxFocusMode'), fx.focusMode);
  gl.uniform4fv(location('uFxFocusArea'), fx.focusArea);
  gl.uniform3fv(location('uFxTilt'), fx.tilt);
  gl.uniform1f(location('uFxBlur'), fx.blur);
  gl.uniform1f(location('uFxBokeh'), fx.bokeh);
  gl.uniform1f(location('uFxAberration'), fx.aberration);
  gl.uniform1f(location('uFxGlitch'), fx.glitch);
  gl.uniform1f(location('uFxGlitchSeed'), fx.glitchSeed);
  gl.uniform1f(location('uFxHalftone'), fx.halftone);
  gl.uniform1f(location('uFxHalftoneSize'), fx.halftoneSize);
  gl.uniform3fv(location('uFxLeakColor'), fx.leakColor);
  gl.uniform1f(location('uFxLeakStrength'), fx.leakStrength);
  gl.uniform1f(location('uFxLeakAngle'), fx.leakAngle);
  gl.uniform1f(location('uFxDust'), fx.dust);
  gl.uniform1f(location('uFxScratches'), fx.scratches);
};

const setRetouchUniforms = (current: Engine, edits: PhotoEdits, source: HTMLImageElement) => {
  const { gl, locations } = current;
  const mask = edits.retouch.isPersonOnly ? photoPersonMaskStore.getMask(source) : null;
  const retouch = photoRetouchUniforms.getRetouchUniforms(edits.retouch, mask !== null);
  const location = (name: string) => locations.get(name) ?? null;

  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_2D, current.person);
  if (mask && current.uploadedPerson !== mask) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
    current.uploadedPerson = mask;
  }
  gl.uniform1i(location('uPerson'), 4);
  gl.uniformMatrix3fv(location('uPerspective'), false, retouch.perspective);
  gl.uniform1i(location('uSpotCount'), retouch.spotCount);
  gl.uniform4fv(location('uSpots'), retouch.spots);
  gl.uniform2fv(location('uSpotParams'), retouch.params);
  gl.uniform1f(location('uSmoothing'), retouch.smoothing);
  gl.uniform1f(location('uSmoothPerson'), retouch.isPersonOnly ? 1 : 0);
};

const copyToTarget = (pixels: CanvasImageSource, { target, output }: RenderOptions) => {
  target.width = output.width;
  target.height = output.height;
  const context = target.getContext('2d');
  context?.clearRect(0, 0, output.width, output.height);
  context?.drawImage(pixels, 0, 0);
};

const renderFallback = (options: RenderOptions, crop: CropRect) => {
  const { source, edits, output, target } = options;
  const sourceSize = { width: source.naturalWidth, height: source.naturalHeight };
  const [a, b, c, d, e, f] = photoGeometryUtils.toCanvasTransform(sourceSize, edits, crop, output);
  target.width = output.width;
  target.height = output.height;
  const context = target.getContext('2d');
  if (!context) return;

  context.setTransform(a, b, c, d, e, f);
  context.drawImage(source, 0, 0);
};

const render = (renderOptions: RenderOptions) => {
  const { isOriginal, edits } = renderOptions;
  const resolved = photoFilterUtils.resolve(isOriginal ? photoEditUtils.withoutColor(edits) : edits);
  const options = { ...renderOptions, edits: resolved.edits };
  const crop = options.crop ?? options.edits.crop;
  const current = getEngine();
  if (!current) {
    renderFallback(options, crop);
    return;
  }

  const { gl, canvas } = current;
  gl.activeTexture(gl.TEXTURE0);
  const fullSide = Math.min(FULL_TEXTURE_SIDE, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const texture = options.isFullSize
    ? createTexture(gl, options.source, fullSide)
    : uploadTexture(current, options.source);
  canvas.width = options.output.width;
  canvas.height = options.output.height;
  gl.viewport(0, 0, options.output.width, options.output.height);
  gl.bindTexture(gl.TEXTURE_2D, texture.texture);
  setUniforms(current, texture, options, crop);
  setColorUniforms(current, resolved);
  setGradeUniforms(current, resolved.edits);
  setFxUniforms(current, resolved.edits);
  setRetouchUniforms(current, resolved.edits, options.source);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  copyToTarget(canvas, options);
  if (options.isFullSize) gl.deleteTexture(texture.texture);
};

const photoRenderer = {
  FULL_TEXTURE_SIDE,
  render,
};

export { photoRenderer };
