import { Ellipse, Line, Rect } from 'react-konva';
import type { ShapeElement } from '../../design/types';
import { canvasUtils, HIT_FILL } from '../canvasUtils';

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
        strokeWidth={Math.max(height, 1)}
        hitStrokeWidth={Math.max(height, MIN_LINE_HIT)}
      />
    );
  }

  const inset = hasStroke ? strokeWidth / 2 : 0;

  if (shape === 'ellipse') {
    return (
      <Ellipse
        name="content"
        x={width / 2}
        y={height / 2}
        radiusX={Math.max(width / 2 - inset, 0)}
        radiusY={Math.max(height / 2 - inset, 0)}
        fill={fill ?? HIT_FILL}
        {...strokeProps}
      />
    );
  }

  return (
    <Rect
      name="content"
      x={inset}
      y={inset}
      width={Math.max(width - inset * 2, 0)}
      height={Math.max(height - inset * 2, 0)}
      cornerRadius={Math.max(0, canvasUtils.clampRadius(cornerRadius, width, height) - inset)}
      fill={fill ?? HIT_FILL}
      {...strokeProps}
    />
  );
};

export { ShapeNode };
