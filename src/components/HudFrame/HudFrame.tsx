import { classNameUtils } from '../../utils/classNameUtils';
import styles from './HudFrame.module.scss';

const CORNERS = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'] as const;

type HudFrameProps = {
  isDrawn?: boolean;
  className?: string;
};

const HudFrame = ({ isDrawn = false, className }: HudFrameProps) => {
  return (
    <div className={classNameUtils.join(styles.frame, isDrawn && styles.drawn, className)} aria-hidden="true">
      {CORNERS.map((corner) => (
        <span key={corner} className={styles[corner]} />
      ))}
    </div>
  );
};

export { HudFrame };
