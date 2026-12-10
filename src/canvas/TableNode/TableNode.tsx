import type Konva from 'konva';
import { Shape } from 'react-konva';
import { useMemo } from 'react';
import type { TableElement } from '../../design/types';
import { tableLayoutUtils } from '../../utils/tableLayoutUtils';
import { textLayoutUtils } from '../../utils/textLayoutUtils';
import { canvasUtils, HIT_FILL } from '../canvasUtils';

const ROW_LINE_WIDTH = 1.5;
const HEADER_LINE_WIDTH = 3;

type TableNodeProps = {
  element: TableElement;
  width: number;
  color: string;
  lineColor: string;
};

const TableNode = ({ element, width, color, lineColor }: TableNodeProps) => {
  const { text, fontSize, hasHeader } = element;
  const layout = useMemo(
    () => tableLayoutUtils.layoutTable({ text, fontSize, hasHeader, width }),
    [text, fontSize, hasHeader, width],
  );
  const colors = { text: color, accent: lineColor, onAccent: color, mute: lineColor, marker: lineColor };

  const drawScene = (context: Konva.Context) => {
    const canvas = context._context;
    layout.rows.forEach((row, index) => {
      row.cells.forEach((cell) => {
        canvas.save();
        canvas.translate(cell.x, row.y + layout.paddingY);
        textLayoutUtils.drawLayout(canvas, cell.layout, colors);
        canvas.restore();
      });
      if (index === layout.rows.length - 1) return;

      const lineWidth = row.isHeader ? HEADER_LINE_WIDTH : ROW_LINE_WIDTH;
      canvas.fillStyle = lineColor;
      canvas.fillRect(0, row.y + row.height - lineWidth / 2, width, lineWidth);
    });
  };

  return (
    <Shape
      name="content"
      width={width}
      height={layout.height}
      sceneFunc={drawScene}
      hitFunc={canvasUtils.drawRectHit}
      fill={HIT_FILL}
    />
  );
};

export { TableNode };
