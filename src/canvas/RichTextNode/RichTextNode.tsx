import type Konva from 'konva';
import { useRef } from 'react';
import { Shape } from 'react-konva';
import { useImageElement } from '../../hooks/useImageElement';
import type { TextEffectStyle } from '../../utils/textEffectUtils';
import { textFillUtils, type FillCache } from '../../utils/textFillUtils';
import { textLayoutUtils, type TextColors, type TextLayout } from '../../utils/textLayoutUtils';
import { canvasUtils } from '../canvasUtils';

type RichTextNodeProps = {
  layout: TextLayout;
  colors: TextColors;
  effect: TextEffectStyle | null;
  photoSrc?: string;
};

const RichTextNode = ({ layout, colors, effect, photoSrc = '' }: RichTextNodeProps) => {
  const photo = useImageElement(photoSrc);
  const fillCacheRef = useRef<FillCache | null>(null);

  const drawScene = (context: Konva.Context) => {
    const canvas = context._context;
    if (!photo || effect) textLayoutUtils.drawLayout(canvas, layout, colors, effect);
    if (photo) fillCacheRef.current = textFillUtils.drawFilled(canvas, { layout, colors, photo }, fillCacheRef.current);
  };

  return (
    <Shape
      name="content"
      width={layout.width}
      height={layout.height}
      sceneFunc={drawScene}
      hitFunc={canvasUtils.drawRectHit}
    />
  );
};

export { RichTextNode };
