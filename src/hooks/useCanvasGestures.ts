import Konva from 'konva';
import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Point, View } from '../design/canvasViewUtils';
import { canvasViewUtils } from '../design/canvasViewUtils';
import { domUtils } from '../utils/domUtils';
import type { CanvasView } from './useCanvasView';
import { useLatestRef } from './useLatestRef';

type Pinch = {
  view: View;
  distance: number;
  midpoint: Point;
};

type GestureLike = Event & {
  scale: number;
  clientX: number;
  clientY: number;
};

type CanvasGesturesInput = {
  boxRef: RefObject<HTMLElement | null>;
  stageRef: RefObject<Konva.Stage | null>;
  canvasView: CanvasView;
  onGestureStart: () => void;
};

const WHEEL_ZOOM_SPEED = 0.01;
const LINE_HEIGHT_PX = 16;
const MAX_ZOOM_DELTA = 20;
const MIDDLE_BUTTON = 1;
const CONTROL_SELECTOR = 'button, a, [role="button"]';

const isControlTarget = (target: EventTarget | null) => {
  return domUtils.isEditableTarget(target) || (target instanceof Element && Boolean(target.closest(CONTROL_SELECTOR)));
};

const isGesture = (event: Event): event is GestureLike => 'scale' in event && 'clientX' in event;

const getDistance = (first: Point, second: Point) => Math.hypot(second.x - first.x, second.y - first.y);

const getMidpoint = (first: Point, second: Point) => ({ x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 });

const stopKonvaDrag = (stage: Konva.Stage | null) => {
  stage?.find((node: Konva.Node) => node.isDragging()).forEach((node) => node.stopDrag());
};

const useCanvasGestures = ({ boxRef, stageRef, canvasView, onGestureStart }: CanvasGesturesInput) => {
  const [isSpaceDown, setIsSpaceDown] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const latest = useLatestRef({ canvasView, isSpaceDown, onGestureStart });
  const touchesRef = useRef(new Map<number, Point>());

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat || isControlTarget(event.target)) return;
      event.preventDefault();
      setIsSpaceDown(true);
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') setIsSpaceDown(false);
    };
    const handleBlur = () => setIsSpaceDown(false);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const toBoxPoint = (event: { clientX: number; clientY: number }): Point => {
      const rect = box.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const { canvasView: view } = latest.current;
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? LINE_HEIGHT_PX : 1;
      if (event.ctrlKey || event.metaKey) {
        const delta = Math.max(-MAX_ZOOM_DELTA, Math.min(MAX_ZOOM_DELTA, event.deltaY * unit));
        view.zoomBy(Math.exp(-delta * WHEEL_ZOOM_SPEED), toBoxPoint(event));
        return;
      }
      const isHorizontal = event.shiftKey && event.deltaX === 0;
      view.panBy(-(isHorizontal ? event.deltaY : event.deltaX) * unit, -(isHorizontal ? 0 : event.deltaY) * unit);
    };

    let gestureScale = 1;
    const handleGestureStart = (event: Event) => {
      event.preventDefault();
      gestureScale = 1;
    };
    const handleGestureChange = (event: Event) => {
      event.preventDefault();
      if (!isGesture(event) || touchesRef.current.size > 0) return;
      latest.current.canvasView.zoomBy(event.scale / gestureScale, toBoxPoint(event));
      gestureScale = event.scale;
    };

    let pinch: Pinch | null = null;
    let panFrom: Point | null = null;

    const startPinch = () => {
      const [first, second] = [...touchesRef.current.values()];
      pinch = {
        view: latest.current.canvasView.viewRef.current,
        distance: getDistance(first, second),
        midpoint: getMidpoint(first, second),
      };
      latest.current.onGestureStart();
      stopKonvaDrag(stageRef.current);
    };

    const movePinch = (current: Pinch) => {
      const [first, second] = [...touchesRef.current.values()];
      const midpoint = getMidpoint(first, second);
      const scale = current.view.scale * (getDistance(first, second) / current.distance);
      const zoomed = canvasViewUtils.zoomAt(current.view, scale, current.midpoint);
      latest.current.canvasView.set({
        ...zoomed,
        x: zoomed.x + midpoint.x - current.midpoint.x,
        y: zoomed.y + midpoint.y - current.midpoint.y,
      });
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        touchesRef.current.set(event.pointerId, toBoxPoint(event));
        if (touchesRef.current.size === 2) startPinch();
        if (touchesRef.current.size >= 2) event.stopPropagation();
        return;
      }
      if (!latest.current.isSpaceDown && event.button !== MIDDLE_BUTTON) return;

      event.stopPropagation();
      event.preventDefault();
      panFrom = toBoxPoint(event);
      setIsPanning(true);
      latest.current.onGestureStart();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (touchesRef.current.has(event.pointerId)) {
        touchesRef.current.set(event.pointerId, toBoxPoint(event));
        if (!pinch) return;
        event.stopPropagation();
        if (touchesRef.current.size >= 2) movePinch(pinch);
        return;
      }
      if (!panFrom) return;

      const point = toBoxPoint(event);
      latest.current.canvasView.panBy(point.x - panFrom.x, point.y - panFrom.y);
      panFrom = point;
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (touchesRef.current.delete(event.pointerId)) {
        if (pinch) event.stopPropagation();
        if (touchesRef.current.size === 0) pinch = null;
        return;
      }
      if (!panFrom) return;

      panFrom = null;
      setIsPanning(false);
    };

    box.addEventListener('wheel', handleWheel, { passive: false });
    box.addEventListener('gesturestart', handleGestureStart);
    box.addEventListener('gesturechange', handleGestureChange);
    box.addEventListener('pointerdown', handlePointerDown, { capture: true });
    window.addEventListener('pointermove', handlePointerMove, { capture: true });
    window.addEventListener('pointerup', handlePointerUp, { capture: true });
    window.addEventListener('pointercancel', handlePointerUp, { capture: true });
    return () => {
      box.removeEventListener('wheel', handleWheel);
      box.removeEventListener('gesturestart', handleGestureStart);
      box.removeEventListener('gesturechange', handleGestureChange);
      box.removeEventListener('pointerdown', handlePointerDown, { capture: true });
      window.removeEventListener('pointermove', handlePointerMove, { capture: true });
      window.removeEventListener('pointerup', handlePointerUp, { capture: true });
      window.removeEventListener('pointercancel', handlePointerUp, { capture: true });
    };
  }, [boxRef, stageRef, latest]);

  return { isSpaceDown, isPanning };
};

export { useCanvasGestures };
