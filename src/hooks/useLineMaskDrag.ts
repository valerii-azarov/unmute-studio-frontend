import { useRef, type PointerEvent, type RefObject } from 'react';
import { photoMaskUtils, type LineHandle } from '../photo/photoMaskUtils';
import type { CropRect, MaskLine } from '../photo/photoTypes';

type LineMaskDragOptions = {
  containerRef: RefObject<HTMLElement | null>;
  line: MaskLine;
  crop: CropRect;
  onPreview: (line: MaskLine) => void;
  onCommit: () => void;
};

type DragStart = {
  handle: LineHandle;
  pointerId: number;
  clientX: number;
  clientY: number;
  line: MaskLine;
};

const useLineMaskDrag = ({ containerRef, line, crop, onPreview, onCommit }: LineMaskDragOptions) => {
  const dragRef = useRef<DragStart | null>(null);

  const handlePointerDown = (handle: LineHandle) => (event: PointerEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { handle, pointerId: event.pointerId, clientX: event.clientX, clientY: event.clientY, line };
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
    onPreview(photoMaskUtils.moveLinePoint(drag.line, drag.handle, offset));
  };

  const handlePointerEnd = (event: PointerEvent<HTMLElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;

    dragRef.current = null;
    onCommit();
  };

  const getHandleProps = (handle: LineHandle) => ({
    onPointerDown: handlePointerDown(handle),
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerEnd,
    onPointerCancel: handlePointerEnd,
  });

  return { getHandleProps };
};

export { useLineMaskDrag };
