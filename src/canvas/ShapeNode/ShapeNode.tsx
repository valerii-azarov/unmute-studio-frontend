import { Ellipse, Line, Rect } from 'react-konva';
import type { ShapeElement } from '../../design/types';
import { canvasUtils, HIT_FILL } from '../canvasUtils';

const MIN_LINE_WIDTH = 1;
const MIN_LINE_HIT = 24;

type ShapeNodeProps = {
  shape: ShapeElement['shape'];
  width: number;
  height: number;
  fill: string | null;
  stroke: string | null;
  strokeWidth: number;
  cornerRadius: number;
};

const ShapeNode = ({ shape, width, height, fill, stroke, strokeWidth, cornerRadius }: ShapeNodeProps) => {
  const hasStroke = Boolean(stroke) && strokeWidth > 0;
  const strokeProps = hasStroke ? { stroke: stroke ?? undefined, strokeWidth, strokeScaleEnabled: false } : {};

  if (shape === 'line') {
    return (
      <Line
        name="content"
        points={[0, height / 2, width, height / 2]}
        stroke={stroke ?? fill ?? undefined}
        strokeWidth={Math.max(height, MIN_LINE_WIDTH)}
        hitStrokeWidth={Math.max(height, MIN_LINE_HIT)}
      />
    );
  }

  const inset = hasStroke ? strokeWidth / 2 : 0;
  const hitFill = fill ?? HIT_FILL;

  if (shape === 'ellipse') {
    return (
      <Ellipse
        name="content"
        x={width / 2}
        y={height / 2}
        radiusX={Math.max(width / 2 - inset, 0)}
        radiusY={Math.max(height / 2 - inset, 0)}
        fill={hitFill}
        {...strokeProps}
      />
    );
  }

  const innerWidth = Math.max(width - inset * 2, 0);
  const innerHeight = Math.max(height - inset * 2, 0);
  const innerRadius = Math.max(canvasUtils.clampRadius(cornerRadius, width, height) - inset, 0);

  return (
    <Rect
      name="content"
      x={inset}
      y={inset}
      width={innerWidth}
      height={innerHeight}
      cornerRadius={innerRadius}
      fill={hitFill}
      {...strokeProps}
    />
  );
};

export { ShapeNode };
