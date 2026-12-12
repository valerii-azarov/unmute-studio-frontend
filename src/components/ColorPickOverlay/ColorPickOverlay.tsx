import type { PointerEvent } from 'react';
import { ui } from '../../content/ui';
import type { Point } from '../../photo/photoGeometryUtils';
import styles from './ColorPickOverlay.module.scss';

type ColorPickOverlayProps = {
  onPick: (share: Point) => void;
};

const ColorPickOverlay = ({ onPick }: ColorPickOverlayProps) => {
  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const bounds = event.currentTarget.getBoundingClientRect();
    onPick({ x: (event.clientX - bounds.left) / bounds.width, y: (event.clientY - bounds.top) / bounds.height });
  };

  return (
    <button
      type="button"
      className={styles.overlay}
      aria-label={ui.photoEditor.grading.pickArea}
      onPointerDown={handlePointerDown}
    />
  );
};

export { ColorPickOverlay };
