import type Konva from 'konva';
import { Shape } from 'react-konva';
import { useQrMatrix } from '../../hooks/useQrMatrix';
import { qrUtils } from '../../utils/qrUtils';
import { canvasUtils, HIT_FILL } from '../canvasUtils';

const PLACEHOLDER_ALPHA = 0.3;
const SEAM_OVERLAP = 0.5;

type QrNodeProps = {
  value: string;
  width: number;
  height: number;
  color: string;
  background: string | null;
};

const QrNode = ({ value, width, height, color, background }: QrNodeProps) => {
  const matrix = useQrMatrix(value);

  const drawScene = (context: Konva.Context) => {
    const canvas = context._context;
    if (background) {
      canvas.fillStyle = background;
      canvas.fillRect(0, 0, width, height);
    }
    if (!matrix) {
      canvas.globalAlpha = PLACEHOLDER_ALPHA;
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, width, height);
      return;
    }

    const quiet = background ? qrUtils.QUIET_MODULES : 0;
    const total = matrix.length + quiet * 2;
    const cellX = width / total;
    const cellY = height / total;
    canvas.fillStyle = color;
    matrix.forEach((row, rowIndex) => {
      row.forEach((isDark, columnIndex) => {
        if (!isDark) return;
        canvas.fillRect(
          (columnIndex + quiet) * cellX,
          (rowIndex + quiet) * cellY,
          cellX + SEAM_OVERLAP,
          cellY + SEAM_OVERLAP,
        );
      });
    });
  };

  return (
    <Shape
      name="content"
      width={width}
      height={height}
      sceneFunc={drawScene}
      hitFunc={canvasUtils.drawRectHit}
      fill={HIT_FILL}
    />
  );
};

export { QrNode };
