import type { RefObject } from 'react';
import { ui } from '../../content/ui';
import { useCropDrag } from '../../hooks/useCropDrag';
import { photoCropUtils } from '../../photo/photoCropUtils';
import type { CropRect, PhotoSize } from '../../photo/photoTypes';
import styles from './CropOverlay.module.scss';

const GRID_LINES = ['vertical1', 'vertical2', 'horizontal1', 'horizontal2'] as const;

type CropOverlayProps = {
  containerRef: RefObject<HTMLElement | null>;
  crop: CropRect;
  view: PhotoSize;
  straighten: number;
  ratio: number | null;
  onPreview: (crop: CropRect) => void;
  onCommit: () => void;
};

const CropOverlay = ({ containerRef, crop, view, straighten, ratio, onPreview, onCommit }: CropOverlayProps) => {
  const { getHandleProps } = useCropDrag({ containerRef, crop, view, straighten, ratio, onPreview, onCommit });
  const handleTexts = ui.photoEditor.cropHandles;
  const frameStyle = {
    left: `${crop.x * 100}%`,
    top: `${crop.y * 100}%`,
    width: `${crop.width * 100}%`,
    height: `${crop.height * 100}%`,
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.shadeClip} aria-hidden="true">
        <div className={styles.shade} style={frameStyle} />
      </div>
      <div className={styles.frame} style={frameStyle} role="group" aria-label={ui.photoEditor.cropFrame}>
        <button type="button" className={styles.move} aria-label={handleTexts.move} {...getHandleProps('move')} />
        {GRID_LINES.map((line) => (
          <span key={line} className={styles[line]} aria-hidden="true" />
        ))}
        {photoCropUtils.CORNER_HANDLES.map((handle) => (
          <button
            key={handle}
            type="button"
            className={styles[handle]}
            aria-label={handleTexts[handle]}
            {...getHandleProps(handle)}
          >
            <span className={styles.corner} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
};

export { CropOverlay };
