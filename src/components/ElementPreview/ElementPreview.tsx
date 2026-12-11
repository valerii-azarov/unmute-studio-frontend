import { useEffect, useRef } from 'react';
import type { DesignElement, Palette } from '../../design/types';
import { classNameUtils } from '../../utils/classNameUtils';
import { elementPreviewUtils } from './utils/elementPreviewUtils';
import styles from './ElementPreview.module.scss';

const PREVIEW_HEIGHT = 160;

type ElementPreviewProps = {
  element: DesignElement;
  palette: Palette;
  ratio?: number;
  className?: string;
};

const ElementPreview = ({ element, palette, ratio = 1, className }: ElementPreviewProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const width = Math.round(PREVIEW_HEIGHT * ratio);

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d');
    if (!context) return;

    let isActive = true;
    const frame = { width, height: PREVIEW_HEIGHT };
    const draw = () => isActive && elementPreviewUtils.drawPreview(context, element, palette, frame);
    draw();
    void document.fonts.ready.then(draw);
    return () => {
      isActive = false;
    };
  }, [element, palette, width]);

  return (
    <canvas
      ref={canvasRef}
      className={classNameUtils.join(styles.preview, className)}
      width={width}
      height={PREVIEW_HEIGHT}
      aria-hidden="true"
    />
  );
};

export { ElementPreview };
