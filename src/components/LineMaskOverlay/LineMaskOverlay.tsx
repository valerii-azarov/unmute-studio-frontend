import type { RefObject } from 'react';
import { ui } from '../../content/ui';
import { useLineMaskDrag } from '../../hooks/useLineMaskDrag';
import type { CropRect, MaskLine, PhotoSize } from '../../photo/photoTypes';
import { lineMaskUtils } from './utils/lineMaskUtils';
import styles from './LineMaskOverlay.module.scss';

type LineMaskOverlayProps = {
  containerRef: RefObject<HTMLElement | null>;
  line: MaskLine;
  crop: CropRect;
  size: PhotoSize;
  onPreview: (line: MaskLine) => void;
  onCommit: () => void;
};

const LineMaskOverlay = ({ containerRef, line, crop, size, onPreview, onCommit }: LineMaskOverlayProps) => {
  const { getHandleProps } = useLineMaskDrag({ containerRef, line, crop, onPreview, onCommit });
  const texts = ui.photoEditor.masks.lineHandles;
  const guides = lineMaskUtils.getGuides(line, crop, size);
  const viewBox = `0 0 ${size.width} ${size.height}`;

  return (
    <div className={styles.overlay}>
      <svg className={styles.guides} viewBox={viewBox} aria-hidden="true">
        <line className={styles.startGuide} {...guides.startGuide} />
        <line className={styles.endGuide} {...guides.endGuide} />
        <line className={styles.axis} x1={guides.start.x} y1={guides.start.y} x2={guides.end.x} y2={guides.end.y} />
      </svg>
      <button
        type="button"
        className={styles.move}
        style={lineMaskUtils.toPosition(guides.middle)}
        aria-label={texts.move}
        {...getHandleProps('move')}
      >
        <span className={styles.moveDot} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={styles.handle}
        style={lineMaskUtils.toPosition(guides.start)}
        aria-label={texts.start}
        {...getHandleProps('start')}
      >
        <span className={styles.dot} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={styles.handle}
        style={lineMaskUtils.toPosition(guides.end)}
        aria-label={texts.end}
        {...getHandleProps('end')}
      >
        <span className={styles.endDot} aria-hidden="true" />
      </button>
    </div>
  );
};

export { LineMaskOverlay };
