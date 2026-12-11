import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';

type Point = {
  x: number;
  y: number;
};

type View = Point & {
  scale: number;
};

type Pinch = {
  distance: number;
  scale: number;
  anchor: Point;
};

const IDENTITY: View = { scale: 1, x: 0, y: 0 };
const MIN_SCALE = 1;
const MAX_SCALE = 8;
const SNAP_SCALE = 1.05;
const WHEEL_ZOOM_SPEED = 0.01;

const clampScale = (scale: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));

const getMidpoint = (first: Point, second: Point) => ({ x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 });

const getDistance = (first: Point, second: Point) => Math.hypot(second.x - first.x, second.y - first.y);

const toContentPoint = (view: View, point: Point) => ({
  x: (point.x - view.x) / view.scale,
  y: (point.y - view.y) / view.scale,
});

const placeAround = (anchor: Point, content: Point, scale: number): View => ({
  scale,
  x: anchor.x - content.x * scale,
  y: anchor.y - content.y * scale,
});

const useStageZoom = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<View>(IDENTITY);
  const touchesRef = useRef(new Map<number, Point>());
  const pinchRef = useRef<Pinch | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const apply = useCallback((view: View) => {
    viewRef.current = view;
    const viewport = viewportRef.current;
    viewport?.style.setProperty('--view-x', `${view.x}px`);
    viewport?.style.setProperty('--view-y', `${view.y}px`);
    viewport?.style.setProperty('--view-scale', String(view.scale));
    setIsZoomed(view.scale > MIN_SCALE);
  }, []);

  const toStagePoint = useCallback((clientX: number, clientY: number): Point => {
    const rect = stageRef.current?.getBoundingClientRect();
    return { x: clientX - (rect?.left ?? 0), y: clientY - (rect?.top ?? 0) };
  }, []);

  const zoomAround = useCallback(
    (anchor: Point, scale: number) => {
      const view = viewRef.current;
      apply(placeAround(anchor, toContentPoint(view, anchor), clampScale(scale)));
    },
    [apply],
  );

  const startPinch = () => {
    const [first, second] = [...touchesRef.current.values()];
    const view = viewRef.current;
    pinchRef.current = {
      distance: Math.max(1, getDistance(first, second)),
      scale: view.scale,
      anchor: toContentPoint(view, getMidpoint(first, second)),
    };
  };

  const updatePinch = (pinch: Pinch) => {
    const [first, second] = [...touchesRef.current.values()];
    const scale = clampScale((pinch.scale * getDistance(first, second)) / pinch.distance);
    apply(placeAround(getMidpoint(first, second), pinch.anchor, scale));
  };

  const trackDown = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'touch') return false;

    touchesRef.current.set(event.pointerId, toStagePoint(event.clientX, event.clientY));
    if (touchesRef.current.size === 2) startPinch();
    return touchesRef.current.size > 1;
  };

  const trackMove = (event: PointerEvent<HTMLElement>) => {
    if (!touchesRef.current.has(event.pointerId)) return false;

    touchesRef.current.set(event.pointerId, toStagePoint(event.clientX, event.clientY));
    const pinch = pinchRef.current;
    if (pinch && touchesRef.current.size === 2) updatePinch(pinch);
    return touchesRef.current.size > 1;
  };

  const trackUp = (event: PointerEvent<HTMLElement>) => {
    touchesRef.current.delete(event.pointerId);
    if (touchesRef.current.size >= 2 || !pinchRef.current) return;

    pinchRef.current = null;
    if (viewRef.current.scale < SNAP_SCALE) apply(IDENTITY);
  };

  const reset = useCallback(() => apply(IDENTITY), [apply]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new ResizeObserver(reset);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [reset]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (!event.ctrlKey && !event.metaKey) {
        const view = viewRef.current;
        if (view.scale > MIN_SCALE) apply({ ...view, x: view.x - event.deltaX, y: view.y - event.deltaY });
        return;
      }
      const anchor = toStagePoint(event.clientX, event.clientY);
      zoomAround(anchor, viewRef.current.scale * Math.exp(-event.deltaY * WHEEL_ZOOM_SPEED));
    };
    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => stage.removeEventListener('wheel', handleWheel);
  }, [apply, toStagePoint, zoomAround]);

  return { stageRef, viewportRef, isZoomed, trackDown, trackMove, trackUp, reset };
};

export { useStageZoom };
