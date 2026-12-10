import { useRef, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { photoCropUtils, type CropHandle } from '../photo/photoCropUtils';
import type { CropRect, PhotoSize } from '../photo/photoTypes';

const KEY_STEP = 0.01;

const KEY_OFFSETS: Record<string, { x: number; y: number }> = {
  ArrowLeft: { x: -KEY_STEP, y: 0 },
  ArrowRight: { x: KEY_STEP, y: 0 },
  ArrowUp: { x: 0, y: -KEY_STEP },
  ArrowDown: { x: 0, y: KEY_STEP },
};

type CropDragOptions = {
  containerRef: RefObject<HTMLElement | null>;
  crop: CropRect;
  view: PhotoSize;
  straighten: number;
  ratio: number | null;
  onPreview: (crop: CropRect) => void;
  onCommit: () => void;
};

type DragStart = {
  handle: CropHandle;
  pointerId: number;
  clientX: number;
  clientY: number;
  crop: CropRect;
};

const useCropDrag = ({ containerRef, crop, view, straighten, ratio, onPreview, onCommit }: CropDragOptions) => {
  const dragRef = useRef<DragStart | null>(null);
  const geometry = { view, straighten, ratio };

  const handlePointerDown = (handle: CropHandle) => (event: PointerEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { handle, pointerId: event.pointerId, clientX: event.clientX, clientY: event.clientY, crop };
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const container = containerRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !container) return;

    const bounds = container.getBoundingClientRect();
    const offset = {
      x: (event.clientX - drag.clientX) / bounds.width,
      y: (event.clientY - drag.clientY) / bounds.height,
    };
    onPreview(photoCropUtils.dragCrop(drag.crop, drag.handle, offset, geometry));
  };

  const handlePointerEnd = (event: PointerEvent<HTMLElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;

    dragRef.current = null;
    onCommit();
  };

  const handleKeyDown = (handle: CropHandle) => (event: KeyboardEvent<HTMLElement>) => {
    const offset = KEY_OFFSETS[event.key];
    if (!offset) return;

    event.preventDefault();
    onPreview(photoCropUtils.dragCrop(crop, handle, offset, geometry));
  };

  const getHandleProps = (handle: CropHandle) => ({
    onPointerDown: handlePointerDown(handle),
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerEnd,
    onPointerCancel: handlePointerEnd,
    onKeyDown: handleKeyDown(handle),
    onKeyUp: onCommit,
  });

  return { getHandleProps };
};

export { useCropDrag };
