import type Konva from 'konva';
import { Arrow, Ellipse, Rect, Shape } from 'react-konva';
import type { ShapeElement } from '../../design/types';
import { canvasUtils, HIT_FILL } from '../canvasUtils';
import { lineGeometryUtils } from './utils/lineGeometryUtils';
import { shapeGeometryUtils } from './utils/shapeGeometryUtils';

const MIN_LINE_HIT = 24;

type ShapeNodeProps = {
  element: ShapeElement;
  width: number;
  height: number;
  fill: string | null;
  stroke: string | null;
};

const ShapeNode = ({ element, width, height, fill, stroke }: ShapeNodeProps) => {
  const { shape, strokeWidth, cornerRadius } = element;
  const hasStroke = Boolean(stroke) && strokeWidth > 0;
  const strokeProps = hasStroke ? { stroke: stroke ?? undefined, strokeWidth, strokeScaleEnabled: false } : {};
  const inset = hasStroke ? strokeWidth / 2 : 0;
  const hitFill = fill ?? HIT_FILL;

  if (shape === 'line') {
    const thickness = lineGeometryUtils.getThickness({ height, bend: element.bend });
    const head = lineGeometryUtils.getArrowHead(thickness);
    const isDotted = element.dash === 'dotted';
    const color = stroke ?? fill ?? undefined;
    return (
      <Arrow
        name="content"
        points={lineGeometryUtils.getPoints(width, height, thickness, element.bend ?? 0)}
        stroke={color}
        fill={color}
        strokeWidth={thickness}
        hitStrokeWidth={Math.max(thickness, MIN_LINE_HIT)}
        dash={lineGeometryUtils.getDash(element.dash, thickness)}
        lineCap={isDotted ? 'round' : 'butt'}
        lineJoin="round"
        pointerLength={head}
        pointerWidth={head}
        pointerAtBeginning={Boolean(element.arrowStart)}
        pointerAtEnding={Boolean(element.arrowEnd)}
      />
    );
  }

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

  const innerBox = {
    x: inset,
    y: inset,
    width: Math.max(width - inset * 2, 0),
    height: Math.max(height - inset * 2, 0),
  };

  if (shapeGeometryUtils.isPolygonShape(shape)) {
    const points = shapeGeometryUtils.getPoints(shape, innerBox, element.sides);
    const drawScene = (context: Konva.Context, node: Konva.Shape) => {
      context.beginPath();
      shapeGeometryUtils.traceRounded(context, points, cornerRadius);
      context.fillStrokeShape(node);
    };
    return <Shape name="content" width={width} height={height} sceneFunc={drawScene} fill={hitFill} {...strokeProps} />;
  }

  const innerRadius = Math.max(canvasUtils.clampRadius(cornerRadius, width, height) - inset, 0);

  return <Rect name="content" {...innerBox} cornerRadius={innerRadius} fill={hitFill} {...strokeProps} />;
};

export { ShapeNode };
