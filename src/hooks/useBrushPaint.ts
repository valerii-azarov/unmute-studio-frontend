import { useRef, useState, type PointerEvent } from 'react';
import type { Point } from '../photo/photoGeometryUtils';
import { photoMaskUtils } from '../photo/photoMaskUtils';
import type { CropRect } from '../photo/photoTypes';

type BrushPaintOptions = {
  crop: CropRect;
  onStart: (point: Point) => void;
  onMove: (point: Point) => void;
  onEnd: () => void;
};

const readPoint = (event: PointerEvent<HTMLElement>) => {
  const bounds = event.currentTarget.getBoundingClientRect();
  return {
    display: { x: event.clientX - bounds.left, y: event.clientY - bounds.top },
    share: { x: (event.clientX - bounds.left) / bounds.width, y: (event.clientY - bounds.top) / bounds.height },
  };
};

const useBrushPaint = ({ crop, onStart, onMove, onEnd }: BrushPaintOptions) => {
  const pointerRef = useRef<number | null>(null);
  const [cursor, setCursor] = useState<Point | null>(null);

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerRef.current = event.pointerId;
    const { display, share } = readPoint(event);
    setCursor(display);
    onStart(photoMaskUtils.toViewPoint(share, crop));
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const { display, share } = readPoint(event);
    setCursor(display);
    if (pointerRef.current === event.pointerId) onMove(photoMaskUtils.toViewPoint(share, crop));
  };

  const handlePointerEnd = (event: PointerEvent<HTMLElement>) => {
    if (pointerRef.current !== event.pointerId) return;

    pointerRef.current = null;
    onEnd();
  };

  return {
    cursor,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerEnd,
      onPointerCancel: handlePointerEnd,
      onPointerLeave: () => setCursor(null),
    },
  };
};

export { useBrushPaint };
