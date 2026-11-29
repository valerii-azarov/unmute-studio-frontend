import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { SoundWave } from '../../brand/SoundWave/SoundWave';
import type { Format } from '../../content/types';
import styles from './CanvasFooter.module.scss';

type CanvasFooterProps = {
  format: Format;
  text: string;
};

const CanvasFooter = ({ format, text }: CanvasFooterProps) => {
  return (
    <footer className={styles.footer}>
      <Eyebrow className={styles.text}>{text}</Eyebrow>
      <SoundWave bars={14} height={format === 'story' ? 56 : 48} barWidth={6} gap={7} />
    </footer>
  );
};

export { CanvasFooter };
