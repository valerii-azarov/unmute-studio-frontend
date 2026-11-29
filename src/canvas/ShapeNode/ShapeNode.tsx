import { Ellipse, Line, Rect } from 'react-konva';
import type { ShapeElement } from '../../design/types';

type ShapeNodeProps = {
  shape: ShapeElement['shape'];
  width: number;
  height: number;
  fill: string;
};

const ShapeNode = ({ shape, width, height, fill }: ShapeNodeProps) => {
  if (shape === 'ellipse') {
    return <Ellipse name="content" x={width / 2} y={height / 2} radiusX={width / 2} radiusY={height / 2} fill={fill} />;
  }
  if (shape === 'line') {
    return (
      <Line
        name="content"
        points={[0, height / 2, width, height / 2]}
        stroke={fill}
        strokeWidth={Math.max(height, 1)}
        hitStrokeWidth={Math.max(height, 24)}
      />
    );
  }
  return <Rect name="content" width={width} height={height} fill={fill} />;
};

export { ShapeNode };
