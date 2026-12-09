import type Konva from 'konva';
import { Shape } from 'react-konva';
import type { BrandElement } from '../../design/types';
import { brandDrawUtils } from '../../utils/brandDrawUtils';
import { canvasUtils } from '../canvasUtils';

type BrandNodeProps = {
  element: BrandElement;
  width: number;
  height: number;
  color: string;
};

const BrandNode = ({ element, width, height, color }: BrandNodeProps) => {
  const drawScene = (context: Konva.Context) => {
    if (element.brand === 'logo') {
      brandDrawUtils.drawLogo(context._context, width, height, color);
      return;
    }
    if (element.brand === 'arrow') {
      brandDrawUtils.drawArrow(context._context, width, height, color);
      return;
    }
    if (element.brand === 'mic') {
      context._context.save();
      context._context.scale(width / brandDrawUtils.getMicWidth(height), 1);
      brandDrawUtils.drawMic(context._context, height, color);
      context._context.restore();
      return;
    }
    brandDrawUtils.drawSoundWave(context._context, width, height, element.bars, color);
  };

  return <Shape name="content" width={width} height={height} sceneFunc={drawScene} hitFunc={canvasUtils.drawRectHit} />;
};

export { BrandNode };
