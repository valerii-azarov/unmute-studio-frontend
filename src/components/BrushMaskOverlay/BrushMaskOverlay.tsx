import { ui } from '../../content/ui';
import { useBrushPaint } from '../../hooks/useBrushPaint';
import type { Point } from '../../photo/photoGeometryUtils';
import type { CropRect } from '../../photo/photoTypes';
import styles from './BrushMaskOverlay.module.scss';

type BrushMaskOverlayProps = {
  crop: CropRect;
  diameter: number;
  isErasing: boolean;
  onStart: (point: Point) => void;
  onMove: (point: Point) => void;
  onEnd: () => void;
};

const BrushMaskOverlay = ({ crop, diameter, isErasing, onStart, onMove, onEnd }: BrushMaskOverlayProps) => {
  const { cursor, handlers } = useBrushPaint({ crop, onStart, onMove, onEnd });
  const cursorStyle = cursor
    ? { left: `${cursor.x}px`, top: `${cursor.y}px`, width: `${diameter}px`, height: `${diameter}px` }
    : null;

  return (
    <div className={styles.overlay} role="application" aria-label={ui.photoEditor.masks.brushArea} {...handlers}>
      {cursorStyle && <span className={styles.cursor} style={cursorStyle} data-erasing={isErasing} />}
    </div>
  );
};

export { BrushMaskOverlay };
