import type { ReactNode, Ref } from 'react';
import { FORMATS } from '../../content/formats';
import type { Format, Theme } from '../../content/types';
import styles from './Canvas.module.scss';

type CanvasProps = {
  ref?: Ref<HTMLDivElement>;
  format: Format;
  theme: Theme;
  children: ReactNode;
};

const Canvas = ({ ref, format, theme, children }: CanvasProps) => {
  const { width, height } = FORMATS[format];

  return (
    <div ref={ref} className={styles.canvas} data-theme={theme} data-format={format} style={{ width, height }}>
      {children}
    </div>
  );
};

export { Canvas };
