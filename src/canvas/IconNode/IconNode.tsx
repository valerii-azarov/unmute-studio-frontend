import type Konva from 'konva';
import { Shape } from 'react-konva';
import { iconCatalog } from '../../design/iconCatalog';
import type { IconElement } from '../../design/types';
import { iconDrawUtils } from '../../utils/iconDrawUtils';
import { canvasUtils } from '../canvasUtils';

type IconNodeProps = {
  element: IconElement;
  width: number;
  height: number;
  color: string;
};

const IconNode = ({ element, width, height, color }: IconNodeProps) => {
  const node = iconCatalog.ICON_NODES[element.icon];

  const drawScene = (context: Konva.Context) => {
    iconDrawUtils.drawIcon(context._context, { node, width, height, color, strokeWidth: element.strokeWidth });
  };

  return <Shape name="content" width={width} height={height} sceneFunc={drawScene} hitFunc={canvasUtils.drawRectHit} />;
};

export { IconNode };
