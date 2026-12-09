import { useRef } from 'react';
import { useReactiveWave } from '../../hooks/useReactiveWave';
import { classNameUtils } from '../../utils/classNameUtils';
import styles from './ReactiveWave.module.scss';

type ReactiveWaveProps = {
  barWidth: number;
  gap: number;
  className?: string;
};

const ReactiveWave = ({ barWidth, gap, className }: ReactiveWaveProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const count = useReactiveWave(containerRef, barWidth + gap);
  const bars = Array.from({ length: count }, (_, index) => index);

  return (
    <div
      ref={containerRef}
      className={classNameUtils.join(styles.wave, className)}
      style={{ '--bar-width': `${barWidth}px`, '--bar-gap': `${gap}px` }}
      aria-hidden="true"
    >
      {bars.map((index) => (
        <span key={index} className={styles.bar} />
      ))}
    </div>
  );
};

export { ReactiveWave };
