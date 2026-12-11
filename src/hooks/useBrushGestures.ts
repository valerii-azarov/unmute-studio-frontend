import type { PointerEvent } from 'react';

type BrushHandlers = {
  startStroke: (event: PointerEvent<HTMLElement>) => void;
  continueStroke: (event: PointerEvent<HTMLElement>) => void;
  endStroke: (event: PointerEvent<HTMLElement>) => void;
  cancelStroke: () => void;
  hideRing: () => void;
};

type ZoomHandlers = {
  trackDown: (event: PointerEvent<HTMLElement>) => boolean;
  trackMove: (event: PointerEvent<HTMLElement>) => boolean;
  trackUp: (event: PointerEvent<HTMLElement>) => void;
};

const useBrushGestures = (brush: BrushHandlers, zoom: ZoomHandlers) => {
  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (zoom.trackDown(event)) {
      brush.cancelStroke();
      return;
    }
    brush.startStroke(event);
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (zoom.trackMove(event)) return;
    brush.continueStroke(event);
  };

  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
    zoom.trackUp(event);
    brush.endStroke(event);
  };

  return {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerUp,
    onPointerLeave: brush.hideRing,
  };
};

export { useBrushGestures };
