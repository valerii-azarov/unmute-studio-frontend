import type Konva from 'konva';
import { Shape } from 'react-konva';
import type { TextEffectStyle } from '../../utils/textEffectUtils';
import { textLayoutUtils, type TextColors, type TextLayout } from '../../utils/textLayoutUtils';
import { canvasUtils } from '../canvasUtils';

type RichTextNodeProps = {
  layout: TextLayout;
  colors: TextColors;
  effect: TextEffectStyle | null;
};

const RichTextNode = ({ layout, colors, effect }: RichTextNodeProps) => {
  const drawScene = (context: Konva.Context) => {
    textLayoutUtils.drawLayout(context._context, layout, colors, effect);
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
