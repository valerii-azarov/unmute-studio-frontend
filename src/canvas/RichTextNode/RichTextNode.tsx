import type Konva from 'konva';
import { Shape } from 'react-konva';
import { textLayoutUtils, type TextColors, type TextLayout } from '../../utils/textLayoutUtils';
import { canvasUtils } from '../canvasUtils';

type RichTextNodeProps = {
  layout: TextLayout;
  colors: TextColors;
};

const RichTextNode = ({ layout, colors }: RichTextNodeProps) => {
  const drawScene = (context: Konva.Context) => {
    textLayoutUtils.drawLayout(context._context, layout, colors);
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
