import { useRef, type MouseEvent, type PointerEvent, type RefObject } from 'react';
import { photoCurveUtils } from '../photo/photoCurveUtils';
import type { CurvePoint } from '../photo/photoTypes';

const HIT_RADIUS_PX = 22;

type CurveDragOptions = {
  svgRef: RefObject<SVGSVGElement | null>;
  points: CurvePoint[];
  onPreview: (points: CurvePoint[]) => void;
  onCommit: () => void;
};

type CurveDrag = {
  pointerId: number;
  index: number;
  points: CurvePoint[];
};

const toCurvePoint = (svg: SVGSVGElement, event: { clientX: number; clientY: number }) => {
  const bounds = svg.getBoundingClientRect();
  return {
    point: { x: (event.clientX - bounds.left) / bounds.width, y: 1 - (event.clientY - bounds.top) / bounds.height },
    radius: HIT_RADIUS_PX / bounds.width,
  };
};

const useCurveDrag = ({ svgRef, points, onPreview, onCommit }: CurveDragOptions) => {
  const dragRef = useRef<CurveDrag | null>(null);

  const startDrag = (event: PointerEvent<SVGSVGElement>, index: number, nextPoints: CurvePoint[]) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, index, points: nextPoints };
    if (nextPoints !== points) onPreview(nextPoints);
  };

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;

    event.preventDefault();
    const { point, radius } = toCurvePoint(svg, event);
    const nearest = photoCurveUtils.findNearest(points, point, radius);
    if (nearest >= 0) {
      startDrag(event, nearest, points);
      return;
    }

    const inserted = photoCurveUtils.insertPoint(points, point);
    if (inserted) startDrag(event, inserted.index, inserted.points);
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    const svg = svgRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !svg) return;

    const { point } = toCurvePoint(svg, event);
    const isRemoving = photoCurveUtils.isOutside(point) && !photoCurveUtils.isEndpoint(drag.points, drag.index);
    const moved = photoCurveUtils.movePoint(drag.points, drag.index, point);
    drag.points = moved;
    onPreview(isRemoving ? photoCurveUtils.removePoint(moved, drag.index) : moved);
  };

  const handlePointerEnd = (event: PointerEvent<SVGSVGElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;

    dragRef.current = null;
    onCommit();
  };

  const handleDoubleClick = (event: MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;

    const { point, radius } = toCurvePoint(svg, event);
    const nearest = photoCurveUtils.findNearest(points, point, radius);
    if (nearest < 0 || photoCurveUtils.isEndpoint(points, nearest)) return;

    onPreview(photoCurveUtils.removePoint(points, nearest));
    onCommit();
  };

  return {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerEnd,
    onPointerCancel: handlePointerEnd,
    onDoubleClick: handleDoubleClick,
  };
};

export { useCurveDrag };
