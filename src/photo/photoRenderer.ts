import { ADJUSTMENT_MAX, ADJUSTMENTS } from './photoPresets';
import { photoGeometryUtils } from './photoGeometryUtils';
import { FRAGMENT_SHADER, VERTEX_SHADER } from './photoShader';
import type { AdjustmentKey, CropRect, PhotoEdits, PhotoSize } from './photoTypes';

type RenderOptions = {
  source: HTMLImageElement;
  edits: PhotoEdits;
  output: PhotoSize;
  target: HTMLCanvasElement;
  crop?: CropRect;
  isOriginal?: boolean;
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
};

const MAX_TEXTURE_SIDE = 2048;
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
  const names = ['uImage', 'uOutputSize', 'uTextureSize', 'uMatrix', 'uOutside', 'uPixelRadius'];
  const locations = new Map(
    [...names, ...ADJUSTMENTS.map(({ key }) => getUniformName(key))].map((name) => [
      name,
      gl.getUniformLocation(program, name),
    ]),
  );
  canvas.addEventListener('webglcontextlost', () => {
    engine = null;
  });
  return { gl, canvas, locations, textures: new Map() };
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

const getTextureSource = (source: HTMLImageElement): { pixels: TexImageSource; size: PhotoSize } => {
  const width = source.naturalWidth;
  const height = source.naturalHeight;
  const factor = Math.min(1, MAX_TEXTURE_SIDE / Math.max(width, height));
  if (factor === 1) return { pixels: source, size: { width, height } };

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * factor);
  canvas.height = Math.round(height * factor);
  canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height);
  return { pixels: canvas, size: { width: canvas.width, height: canvas.height } };
};

const uploadTexture = ({ gl, textures }: Engine, source: HTMLImageElement) => {
  const cached = textures.get(source);
  if (cached) {
    textures.delete(source);
    textures.set(source, cached);
    return cached;
  }

  const { pixels, size } = getTextureSource(source);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const entry = { texture, size };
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
    const value = options.isOriginal ? 0 : edits.adjustments[key] / ADJUSTMENT_MAX;
    gl.uniform1f(locations.get(getUniformName(key)) ?? null, value);
  });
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

const render = (options: RenderOptions) => {
  const crop = options.crop ?? options.edits.crop;
  const current = getEngine();
  if (!current) {
    renderFallback(options, crop);
    return;
  }

  const { gl, canvas } = current;
  const texture = uploadTexture(current, options.source);
  canvas.width = options.output.width;
  canvas.height = options.output.height;
  gl.viewport(0, 0, options.output.width, options.output.height);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture.texture);
  setUniforms(current, texture, options, crop);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  copyToTarget(canvas, options);
};

const photoRenderer = {
  render,
};

export { photoRenderer };
