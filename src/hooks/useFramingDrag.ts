import type Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useRef } from 'react';
import { imageNodeUtils, type PhotoSource } from '../canvas/ImageNode/utils/imageNodeUtils';
import type { PhotoFocus } from '../photo/photoTypes';

const WHEEL_ZOOM_SPEED = 0.0015;
const PERCENT = 100;

type FocusPatch = {
  focusX: number;
  focusY: number;
  zoom: number;
};

type FramingDragOptions = {
  image: PhotoSource | null;
  width: number;
  height: number;
  focus: PhotoFocus;
  onFocusChange: (patch: FocusPatch) => void;
  onFocusEnd: () => void;
};

type DragStart = {
  pointer: Konva.Vector2d;
  focus: PhotoFocus;
  inverse: Konva.Transform;
};

const clampPercent = (value: number) => Math.max(0, Math.min(PERCENT, value));

const getOverflow = (image: PhotoSource, width: number, height: number, focus: PhotoFocus) => {
  const full = imageNodeUtils.getFullRect(image, width, height, focus);
  return { x: full.width - width, y: full.height - height };
};

const useFramingDrag = ({ image, width, height, focus, onFocusChange, onFocusEnd }: FramingDragOptions) => {
  const startRef = useRef<DragStart | null>(null);

  const toPatch = (next: PhotoFocus): FocusPatch => ({ focusX: next.x, focusY: next.y, zoom: next.zoom });

  const handlePointerDown = (event: KonvaEventObject<PointerEvent>) => {
    const stage = event.target.getStage();
    const pointer = stage?.getPointerPosition();
    if (!image || !stage || !pointer) return;

    event.cancelBubble = true;
    const inverse = event.currentTarget.getAbsoluteTransform().copy().invert();
    startRef.current = { pointer: inverse.point(pointer), focus, inverse };

    const handleMove = (moveEvent: PointerEvent) => {
      const start = startRef.current;
      if (!start) return;

      stage.setPointersPositions(moveEvent);
      const current = stage.getPointerPosition();
      if (!current) return;

      const local = start.inverse.point(current);
      const overflow = getOverflow(image, width, height, start.focus);
      const deltaX = overflow.x > 0 ? ((local.x - start.pointer.x) / overflow.x) * PERCENT : 0;
      const deltaY = overflow.y > 0 ? ((local.y - start.pointer.y) / overflow.y) * PERCENT : 0;
      onFocusChange(
        toPatch({ ...start.focus, x: clampPercent(start.focus.x - deltaX), y: clampPercent(start.focus.y - deltaY) }),
      );
    };

    const handleUp = () => {
      startRef.current = null;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      onFocusEnd();
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const handleWheel = (event: KonvaEventObject<WheelEvent>) => {
    event.evt.preventDefault();
    event.cancelBubble = true;
    const factor = Math.exp(-event.evt.deltaY * WHEEL_ZOOM_SPEED);
    const zoom = Math.max(imageNodeUtils.MIN_ZOOM, Math.min(imageNodeUtils.MAX_ZOOM, focus.zoom * factor));
    onFocusChange(toPatch({ ...focus, zoom }));
  };

  return { handlePointerDown, handleWheel };
};

export { useFramingDrag, type FocusPatch };
