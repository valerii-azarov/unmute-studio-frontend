import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { Logo } from '../../brand/Logo/Logo';
import type { Format } from '../../content/types';
import { ui } from '../../content/ui';
import styles from './CanvasHeader.module.scss';

type CanvasHeaderProps = {
  format: Format;
};

const CanvasHeader = ({ format }: CanvasHeaderProps) => {
  return (
    <header className={styles.header}>
      <Logo size={format === 'story' ? 56 : 50} />
      <Eyebrow>{ui.instagram}</Eyebrow>
    </header>
  );
};

export { CanvasHeader };
