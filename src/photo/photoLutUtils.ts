type LutTable = {
  size: number;
  data: Uint8Array;
};

type ParsedCube = {
  size: number;
  values: Float32Array;
  domainMin: number[];
  domainMax: number[];
  title: string | null;
};

const TARGET_SIZE = 33;
const MIN_SIZE = 2;
const MAX_SIZE = 65;
const CHANNELS = 3;
const BYTE_MAX = 255;

const readNumbers = (line: string) => line.trim().split(/\s+/).map(Number);

const parseLines = (text: string): ParsedCube | null => {
  let size = 0;
  let title: string | null = null;
  let domainMin = [0, 0, 0];
  let domainMax = [1, 1, 1];
  const values: number[] = [];

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;

    const [keyword, ...rest] = line.split(/\s+/);
    if (keyword === 'TITLE') title = rest.join(' ').replace(/^"|"$/g, '');
    else if (keyword === 'LUT_3D_SIZE') size = Number(rest[0]);
    else if (keyword === 'LUT_1D_SIZE') return null;
    else if (keyword === 'DOMAIN_MIN') domainMin = rest.map(Number);
    else if (keyword === 'DOMAIN_MAX') domainMax = rest.map(Number);
    else if (/^[-+.\d]/.test(keyword)) values.push(...readNumbers(line).slice(0, CHANNELS));
  }

  const isSizeValid = Number.isInteger(size) && size >= MIN_SIZE && size <= MAX_SIZE;
  if (!isSizeValid || values.length !== size ** 3 * CHANNELS || values.some((value) => !Number.isFinite(value)))
    return null;

  return { size, values: Float32Array.from(values), domainMin, domainMax, title };
};

const sampleChannel = (cube: ParsedCube, red: number, green: number, blue: number, channel: number) => {
  const { size, values } = cube;
  const index = (r: number, g: number, b: number) => ((b * size + g) * size + r) * CHANNELS + channel;
  const scale = size - 1;
  const [r0, g0, b0] = [red, green, blue].map((value) => Math.min(scale - 1, Math.floor(value * scale)));
  const [rt, gt, bt] = [red * scale - r0, green * scale - g0, blue * scale - b0];
  const lerp = (from: number, to: number, share: number) => from + (to - from) * share;
  const plane = (b: number) =>
    lerp(
      lerp(values[index(r0, g0, b)], values[index(r0 + 1, g0, b)], rt),
      lerp(values[index(r0, g0 + 1, b)], values[index(r0 + 1, g0 + 1, b)], rt),
      gt,
    );
  return lerp(plane(b0), plane(b0 + 1), bt);
};

const toTable = (cube: ParsedCube): LutTable => {
  const size = Math.min(cube.size, TARGET_SIZE);
  const data = new Uint8Array(size ** 3 * CHANNELS);
  const step = 1 / (size - 1);

  for (let blue = 0; blue < size; blue++) {
    for (let green = 0; green < size; green++) {
      for (let red = 0; red < size; red++) {
        const offset = ((blue * size + green) * size + red) * CHANNELS;
        for (let channel = 0; channel < CHANNELS; channel++) {
          const value = sampleChannel(cube, red * step, green * step, blue * step, channel);
          const range = cube.domainMax[channel] - cube.domainMin[channel] || 1;
          const normalized = (value - cube.domainMin[channel]) / range;
          data[offset + channel] = Math.round(Math.max(0, Math.min(1, normalized)) * BYTE_MAX);
        }
      }
    }
  }
  return { size, data };
};

const parseCube = (text: string) => {
  const cube = parseLines(text);
  if (!cube) return null;

  return { table: toTable(cube), title: cube.title };
};

const encode = ({ size, data }: LutTable) => {
  const bytes = new Uint8Array(data.length + 1);
  bytes[0] = size;
  bytes.set(data, 1);
  let text = '';
  bytes.forEach((byte) => {
    text += String.fromCharCode(byte);
  });
  return btoa(text);
};

const decode = (code: string): LutTable | null => {
  try {
    const bytes = Uint8Array.from(atob(code), (symbol) => symbol.charCodeAt(0));
    const size = bytes[0];
    const data = bytes.slice(1);
    return size >= MIN_SIZE && data.length === size ** 3 * CHANNELS ? { size, data } : null;
  } catch {
    return null;
  }
};

const photoLutUtils = {
  parseCube,
  encode,
  decode,
};

export type { LutTable };
export { photoLutUtils };
