import type Konva from 'konva';
import { Shape } from 'react-konva';
import { textLayoutUtils, type TextColors, type TextLayout } from '../../utils/textLayoutUtils';

type RichTextNodeProps = {
  layout: TextLayout;
  colors: TextColors;
};

const RichTextNode = ({ layout, colors }: RichTextNodeProps) => {
  const drawScene = (context: Konva.Context) => {
    textLayoutUtils.drawLayout(context._context, layout, colors);
  };

  const drawHit = (context: Konva.Context, shape: Konva.Shape) => {
    context.beginPath();
    context.rect(0, 0, shape.width(), shape.height());
    context.closePath();
    context.fillStrokeShape(shape);
  };

  return <Shape name="content" width={layout.width} height={layout.height} sceneFunc={drawScene} hitFunc={drawHit} />;
};

export { RichTextNode };
