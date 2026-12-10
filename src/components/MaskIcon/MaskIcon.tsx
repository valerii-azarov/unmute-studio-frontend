import { useMaskIcon } from '../../hooks/useMaskIcon';
import type { MaskId } from '../../photo/photoTypes';
import styles from './MaskIcon.module.scss';

const ICON_COLOR = '#a3a3a8';

type MaskIconProps = {
  mask: MaskId;
};

const MaskIcon = ({ mask }: MaskIconProps) => {
  const canvasRef = useMaskIcon(mask, ICON_COLOR);

  return <canvas ref={canvasRef} className={styles.icon} aria-hidden="true" />;
};

export { MaskIcon };
