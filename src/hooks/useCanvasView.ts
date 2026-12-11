import { useLayoutEffect, useState, type RefObject } from 'react';
import { canvasViewUtils, type Point, type Rect, type Size, type View } from '../design/canvasViewUtils';
import { useLatestRef } from './useLatestRef';

type StoredView = {
  pageKey: string;
  view: View;
};

type CanvasViewInput = {
  boxRef: RefObject<HTMLElement | null>;
  areaRef: RefObject<HTMLElement | null>;
  page: Size;
};

type Layout = {
  box: Size;
  area: Rect;
};

const EMPTY_LAYOUT: Layout = { box: { width: 0, height: 0 }, area: { x: 0, y: 0, width: 0, height: 0 } };

const readLayout = (box: HTMLElement, area: HTMLElement): Layout => ({
  box: { width: box.clientWidth, height: box.clientHeight },
  area: { x: area.offsetLeft, y: area.offsetTop, width: area.offsetWidth, height: area.offsetHeight },
});

const useCanvasView = ({ boxRef, areaRef, page }: CanvasViewInput) => {
  const [layout, setLayout] = useState<Layout>(EMPTY_LAYOUT);
  const { box, area } = layout;
  const [stored, setStored] = useState<StoredView | null>(null);
  const pageKey = `${page.width}x${page.height}`;
  const manual = stored?.pageKey === pageKey ? stored.view : null;
  const view = manual ?? canvasViewUtils.fitPage(area, page);
  const viewRef = useLatestRef(view);

  useLayoutEffect(() => {
    const boxElement = boxRef.current;
    const areaElement = areaRef.current;
    if (!boxElement || !areaElement) return;

    const update = () => setLayout(readLayout(boxElement, areaElement));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(boxElement);
    observer.observe(areaElement);
    return () => observer.disconnect();
  }, [boxRef, areaRef]);

  const apply = (next: View) => setStored({ pageKey, view: next });

  const update = (change: (current: View) => View) => {
    const next = change(viewRef.current);
    viewRef.current = next;
    apply(next);
  };

  const zoomTo = (scale: number, anchor: Point = canvasViewUtils.getCenter(area)) => {
    update((current) => canvasViewUtils.zoomAt(current, scale, anchor));
  };

  const zoomBy = (factor: number, anchor: Point) => {
    update((current) => canvasViewUtils.zoomAt(current, current.scale * factor, anchor));
  };

  const panBy = (deltaX: number, deltaY: number) => {
    update((current) => ({ ...current, x: current.x + deltaX, y: current.y + deltaY }));
  };

  return {
    view,
    viewRef,
    box,
    area,
    isFit: manual === null,
    set: apply,
    zoomTo,
    zoomBy,
    panBy,
    zoomIn: () => zoomTo(canvasViewUtils.getNextPreset(viewRef.current.scale)),
    zoomOut: () => zoomTo(canvasViewUtils.getPreviousPreset(viewRef.current.scale)),
    fit: () => setStored(null),
    fitRect: (rect: Rect) => apply(canvasViewUtils.fitRect(area, rect)),
  };
};

type CanvasView = ReturnType<typeof useCanvasView>;

export type { CanvasView };
export { useCanvasView };
