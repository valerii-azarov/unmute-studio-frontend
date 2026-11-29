import { useRef, type ReactNode } from 'react';
import { FORMATS } from '../../content/formats';
import type { Format } from '../../content/types';
import { useScaleToFit } from '../../hooks/useScaleToFit';
import styles from './Preview.module.scss';

type PreviewProps = {
  format: Format;
  children: ReactNode;
};

const Preview = ({ format, children }: PreviewProps) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const { width, height } = FORMATS[format];
  const scale = useScaleToFit(boxRef, width, height);

  return (
    <div className={styles.preview}>
      <div ref={boxRef} className={styles.box} style={{ '--ratio': `${width} / ${height}` }}>
        <div className={styles.frame} style={{ width: width * scale, height: height * scale }}>
          <div className={styles.scaler} style={{ transform: `scale(${scale})` }}>
            {children}
          </div>
        </div>
      </div>
      <p className={styles.size}>
        {width}×{height}
      </p>
    </div>
  );
};

export { Preview };
