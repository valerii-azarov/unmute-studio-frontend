import { useRef, type PointerEvent, type RefObject } from 'react';
import type { CropHandle } from '../photo/photoCropUtils';
import { photoRegionUtils } from '../photo/photoRegionUtils';
import type { CropRect, PhotoRegion } from '../photo/photoTypes';

type RegionDragOptions = {
  containerRef: RefObject<HTMLElement | null>;
  region: PhotoRegion;
  crop: CropRect;
  onPreview: (region: PhotoRegion) => void;
  onCommit: () => void;
};

type DragStart = {
  handle: CropHandle;
  pointerId: number;
  clientX: number;
  clientY: number;
  region: PhotoRegion;
};

const useRegionDrag = ({ containerRef, region, crop, onPreview, onCommit }: RegionDragOptions) => {
  const dragRef = useRef<DragStart | null>(null);

  const handlePointerDown = (handle: CropHandle) => (event: PointerEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { handle, pointerId: event.pointerId, clientX: event.clientX, clientY: event.clientY, region };
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const container = containerRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !container) return;

    const bounds = container.getBoundingClientRect();
    const offset = {
      x: ((event.clientX - drag.clientX) / bounds.width) * crop.width,
      y: ((event.clientY - drag.clientY) / bounds.height) * crop.height,
    };
    onPreview(photoRegionUtils.dragRegion(drag.region, drag.handle, offset));
  };

  const handlePointerEnd = (event: PointerEvent<HTMLElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;

    dragRef.current = null;
    onCommit();
  };

  const getHandleProps = (handle: CropHandle) => ({
    onPointerDown: handlePointerDown(handle),
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerEnd,
    onPointerCancel: handlePointerEnd,
  });

  return { getHandleProps };
};

export { useRegionDrag };
