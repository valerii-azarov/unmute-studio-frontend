import { useEffect, useRef } from 'react';
import { photoFormUtils } from '../photo/photoFormUtils';
import type { MaskId } from '../photo/photoTypes';

const ICON_SIZE = 28;
const ICON_PADDING = 3;
const ICON_RADIUS = 5;
const ICON_ASPECT = 0.8;
const ICON_PIXEL_RATIO = 2;

const useMaskIcon = (mask: MaskId, color: string) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d');
    if (!context) return;

    const side = ICON_SIZE * ICON_PIXEL_RATIO;
    context.canvas.width = side;
    context.canvas.height = side;
    context.scale(ICON_PIXEL_RATIO, ICON_PIXEL_RATIO);
    const inner = ICON_SIZE - ICON_PADDING * 2;
    const height = inner * ICON_ASPECT;
    const rect = { x: ICON_PADDING, y: (ICON_SIZE - height) / 2, width: inner, height };
    context.fillStyle = color;
    context.fill(photoFormUtils.createMaskPath(mask, rect, ICON_RADIUS));
  }, [mask, color]);

  return canvasRef;
};

export { useMaskIcon };
