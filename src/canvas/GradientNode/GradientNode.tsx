import type Konva from 'konva';
import { Shape } from 'react-konva';
import type { BackgroundGradient } from '../../design/types';
import { gradientUtils } from '../../utils/gradientUtils';

type GradientNodeProps = {
  gradient: BackgroundGradient;
  from: string;
  to: string;
  width: number;
  height: number;
  pageCount: number;
};

const GradientNode = ({ gradient, from, to, width, height, pageCount }: GradientNodeProps) => {
  const drawScene = (context: Konva.Context) => {
    gradientUtils.fillGradient(context._context, { gradient, from, to, width, height, pageCount });
  };

  return <Shape name="background" width={width * pageCount} height={height} listening={false} sceneFunc={drawScene} />;
};

export { GradientNode };
