import type { RefObject } from 'react';
import { ui } from '../../content/ui';
import { useSplitDrag } from '../../hooks/useSplitDrag';
import styles from './CompareDivider.module.scss';

const PERCENT = 100;

type CompareDividerProps = {
  containerRef: RefObject<HTMLElement | null>;
  originalRef: RefObject<HTMLCanvasElement | null>;
};

const CompareDivider = ({ containerRef, originalRef }: CompareDividerProps) => {
  const { share, handleProps } = useSplitDrag(containerRef);
  const texts = ui.photoEditor.split;
  const percent = Math.round(share * PERCENT);
  const originalStyle = { clipPath: `inset(0 ${PERCENT - share * PERCENT}% 0 0)` };
  const handleStyle = { left: `${share * PERCENT}%` };

  return (
    <div className={styles.split}>
      <canvas ref={originalRef} className={styles.original} style={originalStyle} aria-hidden="true" />
      <span className={styles.before}>{texts.before}</span>
      <span className={styles.after}>{texts.after}</span>
      <div
        className={styles.handle}
        style={handleStyle}
        role="slider"
        tabIndex={0}
        aria-label={texts.label}
        aria-valuemin={0}
        aria-valuemax={PERCENT}
        aria-valuenow={percent}
        {...handleProps}
      >
        <span className={styles.line} aria-hidden="true" />
        <span className={styles.knob} aria-hidden="true">
          <svg className={styles.icon} viewBox="0 0 24 24">
            <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </span>
      </div>
    </div>
  );
};

export { CompareDivider };
