import { useRef, type PointerEvent, type RefObject } from 'react';
import type { Point } from '../photo/photoGeometryUtils';
import { photoMaskUtils } from '../photo/photoMaskUtils';
import type { CropRect } from '../photo/photoTypes';

type SpotSourceDragOptions = {
  containerRef: RefObject<HTMLElement | null>;
  crop: CropRect;
  onPreview: (id: string, viewPoint: Point) => void;
  onCommit: () => void;
};

type DragState = {
  id: string;
  pointerId: number;
};

const useSpotSourceDrag = ({ containerRef, crop, onPreview, onCommit }: SpotSourceDragOptions) => {
  const dragRef = useRef<DragState | null>(null);

  const handlePointerDown = (id: string) => (event: PointerEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { id, pointerId: event.pointerId };
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const container = containerRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !container) return;

    const bounds = container.getBoundingClientRect();
    const share = {
      x: Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width)),
      y: Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height)),
    };
    onPreview(drag.id, photoMaskUtils.toViewPoint(share, crop));
  };

  const handlePointerEnd = (event: PointerEvent<HTMLElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;

    dragRef.current = null;
    onCommit();
  };

  const getSourceProps = (id: string) => ({
    onPointerDown: handlePointerDown(id),
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerEnd,
    onPointerCancel: handlePointerEnd,
  });

  return { getSourceProps };
};

export { useSpotSourceDrag };
