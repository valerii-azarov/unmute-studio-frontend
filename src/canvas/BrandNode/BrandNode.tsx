import type Konva from 'konva';
import { Shape } from 'react-konva';
import type { BrandElement } from '../../design/types';
import { brandDrawUtils } from '../../utils/brandDrawUtils';
import { brandMarkUtils } from '../../utils/brandMarkUtils';
import { canvasUtils } from '../canvasUtils';

type BrandNodeProps = {
  element: BrandElement;
  width: number;
  height: number;
  color: string;
};

const BrandNode = ({ element, width, height, color }: BrandNodeProps) => {
  const drawScene = (context: Konva.Context) => {
    const canvas = context._context;
    switch (element.brand) {
      case 'logo':
        return brandDrawUtils.drawLogo(canvas, width, height, color);
      case 'arrow':
        return brandDrawUtils.drawArrow(canvas, width, height, color);
      case 'mic':
        canvas.save();
        canvas.scale(width / brandDrawUtils.getMicWidth(height), 1);
        brandDrawUtils.drawMic(canvas, height, color);
        canvas.restore();
        return;
      case 'soundWave':
        return brandDrawUtils.drawSoundWave(canvas, width, height, element.bars, color);
      case 'scribbleCircle':
        return brandMarkUtils.drawScribbleCircle(canvas, width, height, color);
      case 'scribbleUnderline':
        return brandMarkUtils.drawScribbleUnderline(canvas, width, height, color);
      case 'curlyArrow':
        return brandMarkUtils.drawCurlyArrow(canvas, width, height, color);
      case 'corners':
        return brandMarkUtils.drawCorners(canvas, width, height, color);
      case 'equalizer':
        return brandMarkUtils.drawEqualizer(canvas, width, height, color);
    }
  };

  return <Shape name="content" width={width} height={height} sceneFunc={drawScene} hitFunc={canvasUtils.drawRectHit} />;
};

export { BrandNode };
