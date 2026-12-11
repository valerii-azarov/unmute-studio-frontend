import type Konva from 'konva';
import { useMemo } from 'react';
import { Shape } from 'react-konva';
import type { BackgroundPattern } from '../../design/types';
import { patternUtils } from '../../utils/patternUtils';

type PatternNodeProps = {
  pattern: BackgroundPattern;
  color: string;
  width: number;
  height: number;
};

const PatternNode = ({ pattern, color, width, height }: PatternNodeProps) => {
  const tile = useMemo(
    () => patternUtils.createTile(pattern.id, pattern.size, color),
    [pattern.id, pattern.size, color],
  );

  const drawScene = (context: Konva.Context) => patternUtils.fillPattern(context._context, tile, width, height);

  return (
    <Shape
      name="background"
      width={width}
      height={height}
      opacity={pattern.opacity}
      listening={false}
      sceneFunc={drawScene}
    />
  );
};

export { PatternNode };
