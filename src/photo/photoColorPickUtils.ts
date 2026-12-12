type PickedColor = {
  hue: number;
  swatch: string;
};

const FULL_TURN = 360;
const HEX_BASE = 16;
const MIN_CHROMA = 0.04;

const toHex = (value: number) => value.toString(HEX_BASE).padStart(2, '0');

const getHue = (red: number, green: number, blue: number) => {
  const high = Math.max(red, green, blue);
  const delta = high - Math.min(red, green, blue);
  if (delta < MIN_CHROMA) return null;

  const sector =
    high === red
      ? (green - blue) / delta + (green < blue ? 6 : 0)
      : high === green
        ? (blue - red) / delta + 2
        : (red - green) / delta + 4;
  return Math.round((sector / 6) * FULL_TURN) % FULL_TURN;
};

const readColor = (canvas: HTMLCanvasElement, shareX: number, shareY: number): PickedColor | null => {
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;

  const x = Math.min(canvas.width - 1, Math.max(0, Math.floor(shareX * canvas.width)));
  const y = Math.min(canvas.height - 1, Math.max(0, Math.floor(shareY * canvas.height)));
  const [red, green, blue] = context.getImageData(x, y, 1, 1).data;
  const hue = getHue(red / 255, green / 255, blue / 255);
  if (hue === null) return null;

  return { hue, swatch: `#${toHex(red)}${toHex(green)}${toHex(blue)}` };
};

const photoColorPickUtils = {
  readColor,
};

export type { PickedColor };
export { photoColorPickUtils };
