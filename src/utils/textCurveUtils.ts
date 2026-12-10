const MAX_ARC_RADIANS = Math.PI * 1.9;
const CURVE_MAX = 100;
const BOUND_SAMPLES = 48;

type ArcGlyph = {
  text: string;
  x: number;
  y: number;
  rotation: number;
};

type ArcLayout = {
  glyphs: ArcGlyph[];
  width: number;
  height: number;
};

type ArcOptions = {
  characters: string[];
  advances: number[];
  curve: number;
  ascent: number;
  descent: number;
};

type Point = {
  x: number;
  y: number;
};

const getPoint = (angle: number, radius: number, direction: number): Point => ({
  x: radius * Math.sin(angle),
  y: -direction * radius * Math.cos(angle),
});

const getBounds = (points: Point[]) => {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  return { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
};

const sampleArc = (sweep: number, radii: number[], direction: number) => {
  const angles = Array.from({ length: BOUND_SAMPLES + 1 }, (_, index) => -sweep / 2 + (sweep * index) / BOUND_SAMPLES);
  return radii.flatMap((radius) => angles.map((angle) => getPoint(angle, radius, direction)));
};

const layoutArc = ({ characters, advances, curve, ascent, descent }: ArcOptions): ArcLayout => {
  const total = advances.reduce((sum, advance) => sum + advance, 0);
  const direction = Math.sign(curve);
  const sweep = (Math.min(Math.abs(curve), CURVE_MAX) / CURVE_MAX) * MAX_ARC_RADIANS;
  const radius = total / sweep;
  const outer = radius + direction * ascent;
  const inner = radius - direction * descent;
  const bounds = getBounds(sampleArc(sweep, [outer, inner], direction));
  let cursor = -total / 2;

  const glyphs = characters.map((text, index) => {
    const middle = cursor + advances[index] / 2;
    cursor += advances[index];
    const angle = middle / radius;
    const point = getPoint(angle, radius, direction);
    const start = {
      x: point.x - (Math.cos(angle) * advances[index]) / 2,
      y: point.y - (direction * Math.sin(angle) * advances[index]) / 2,
    };
    return { text, x: start.x - bounds.left, y: start.y - bounds.top, rotation: direction * angle };
  });

  return { glyphs, width: bounds.right - bounds.left, height: bounds.bottom - bounds.top };
};

const textCurveUtils = {
  layoutArc,
};

export { textCurveUtils, type ArcLayout };
