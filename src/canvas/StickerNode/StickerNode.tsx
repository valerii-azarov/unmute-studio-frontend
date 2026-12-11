import type Konva from 'konva';
import { Shape } from 'react-konva';
import { stickerArt } from '../../design/stickerArt';
import type { StickerElement } from '../../design/types';
import { stickerDrawUtils } from '../../utils/stickerDrawUtils';
import { canvasUtils } from '../canvasUtils';

type StickerNodeProps = {
  element: StickerElement;
  width: number;
  height: number;
  color: string;
  textColor: string;
};

const StickerNode = ({ element, width, height, color, textColor }: StickerNodeProps) => {
  const art = stickerArt.STICKER_ART[element.sticker];

  const drawScene = (context: Konva.Context) => {
    stickerDrawUtils.drawSticker(context._context, { art, width, height, color, text: element.text, textColor });
  };

  return <Shape name="content" width={width} height={height} sceneFunc={drawScene} hitFunc={canvasUtils.drawRectHit} />;
};

export { StickerNode };
