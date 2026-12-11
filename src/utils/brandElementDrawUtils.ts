import type { BrandElement } from '../design/types';
import { brandDrawUtils } from './brandDrawUtils';
import { brandMarkUtils } from './brandMarkUtils';

type BrandDraw = {
  element: BrandElement;
  width: number;
  height: number;
  color: string;
};

const drawBrand = (context: CanvasRenderingContext2D, { element, width, height, color }: BrandDraw) => {
  switch (element.brand) {
    case 'logo':
      return brandDrawUtils.drawLogo(context, width, height, color);
    case 'arrow':
      return brandDrawUtils.drawArrow(context, width, height, color);
    case 'mic':
      context.save();
      context.scale(width / brandDrawUtils.getMicWidth(height), 1);
      brandDrawUtils.drawMic(context, height, color);
      context.restore();
      return;
    case 'soundWave':
      return brandDrawUtils.drawSoundWave(context, width, height, element.bars, color);
    case 'scribbleCircle':
      return brandMarkUtils.drawScribbleCircle(context, width, height, color);
    case 'scribbleUnderline':
      return brandMarkUtils.drawScribbleUnderline(context, width, height, color);
    case 'curlyArrow':
      return brandMarkUtils.drawCurlyArrow(context, width, height, color);
    case 'corners':
      return brandMarkUtils.drawCorners(context, width, height, color);
    case 'equalizer':
      return brandMarkUtils.drawEqualizer(context, width, height, color);
  }
};

const brandElementDrawUtils = {
  drawBrand,
};

export { brandElementDrawUtils };
