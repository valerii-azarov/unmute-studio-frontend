import type Konva from 'konva';
import { Shape } from 'react-konva';
import type { BrandElement } from '../../design/types';
import { brandElementDrawUtils } from '../../utils/brandElementDrawUtils';
import { canvasUtils } from '../canvasUtils';

type BrandNodeProps = {
  element: BrandElement;
  width: number;
  height: number;
  color: string;
};

const BrandNode = ({ element, width, height, color }: BrandNodeProps) => {
  const drawScene = (context: Konva.Context) => {
    brandElementDrawUtils.drawBrand(context._context, { element, width, height, color });
  };

  return <Shape name="content" width={width} height={height} sceneFunc={drawScene} hitFunc={canvasUtils.drawRectHit} />;
};

export { BrandNode };
