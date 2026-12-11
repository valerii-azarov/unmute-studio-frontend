import Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useRef, type RefObject } from 'react';
import type { Format } from '../content/types';
import { designTokens } from '../design/designTokens';
import { guideUtils, type ActiveGuides, type GapMark, type GuideTargets } from '../utils/guideUtils';

const GUIDE_STROKE = 1;
const GUIDE_DASH = [6, 4];
const GAP_TICK_PX = 5;
const NO_GUIDES: ActiveGuides = { vertical: [], horizontal: [], gaps: [] };

type StageGuidesOptions = {
  stageRef: RefObject<Konva.Stage | null>;
  transformerRef: RefObject<Konva.Transformer | null>;
  format: Format;
  width: number;
  height: number;
  scale: number;
  rotation: number;
  selectedIds: string[];
};

const createLine = (points: number[], scale: number, isDashed: boolean) => {
  return new Konva.Line({
    points,
    stroke: designTokens.PALETTES.dark.lime,
    strokeWidth: GUIDE_STROKE / scale,
    dash: isDashed ? GUIDE_DASH.map((length) => length / scale) : undefined,
    listening: false,
  });
};

const getGapPoints = ({ axis, from, to, at }: GapMark, tick: number) => {
  if (axis === 'x') return [from, at - tick, from, at + tick, from, at, to, at, to, at - tick, to, at + tick];
  return [at - tick, from, at + tick, from, at, from, at, to, at - tick, to, at + tick, to];
};

const useStageGuides = (options: StageGuidesOptions) => {
  const { stageRef, transformerRef, format, width, height, scale, rotation, selectedIds } = options;
  const guidesRef = useRef<Konva.Group>(null);
  const targetsRef = useRef<GuideTargets | null>(null);
  const leadRef = useRef<Konva.Node | null>(null);

  const drawGuides = (guides: ActiveGuides) => {
    const group = guidesRef.current;
    if (!group) return;

    group.destroyChildren();
    guides.vertical.forEach((x) => group.add(createLine([x, 0, x, height], scale, true)));
    guides.horizontal.forEach((y) => group.add(createLine([0, y, width, y], scale, true)));
    guides.gaps.forEach((gap) => group.add(createLine(getGapPoints(gap, GAP_TICK_PX / scale), scale, false)));
    group.getLayer()?.batchDraw();
  };

  const prepareTargets = (ids: string[]) => {
    const stage = stageRef.current;
    targetsRef.current = stage ? guideUtils.collectTargets(stage, format, ids) : null;
  };

  const clearGuides = () => {
    targetsRef.current = null;
    leadRef.current = null;
    drawGuides(NO_GUIDES);
  };

  const getMovedNodes = (node: Konva.Node) => {
    const stage = stageRef.current;
    if (!stage || !selectedIds.includes(node.id())) return [node];

    return selectedIds.flatMap((id) => stage.findOne(`#${id}`) ?? []);
  };

  const handleDragStart = (event: KonvaEventObject<DragEvent>) => {
    const node = event.target;
    if (!node.hasName('element') || leadRef.current) return;

    leadRef.current = node;
    prepareTargets(getMovedNodes(node).map((moved) => moved.id()));
  };

  const handleDragMove = (event: KonvaEventObject<DragEvent>) => {
    const node = event.target;
    const targets = targetsRef.current;
    const stage = node.getStage();
    if (node !== leadRef.current || !targets || !stage) return;
    if (event.evt?.altKey) return drawGuides(NO_GUIDES);

    const nodes = getMovedNodes(node);
    const box = guideUtils.getUnion(nodes.map((moved) => moved.getClientRect({ relativeTo: stage })));
    const threshold = guideUtils.getThreshold(scale);
    const snapX = guideUtils.findAxisSnap('x', box, targets, threshold);
    const snapY = guideUtils.findAxisSnap('y', box, targets, threshold);
    const shift = { x: snapX?.delta ?? 0, y: snapY?.delta ?? 0 };
    nodes.forEach((moved) => moved.position({ x: moved.x() + shift.x, y: moved.y() + shift.y }));
    drawGuides({
      vertical: snapX?.lines ?? [],
      horizontal: snapY?.lines ?? [],
      gaps: [...(snapX?.gaps ?? []), ...(snapY?.gaps ?? [])],
    });
  };

  const snapAnchor = (_previous: Konva.Vector2d, position: Konva.Vector2d, event?: MouseEvent) => {
    const targets = targetsRef.current;
    const stage = stageRef.current;
    const anchor = transformerRef.current?.getActiveAnchor() ?? '';
    const hasRotation = anchor === 'rotater' || guideUtils.isRotated(rotation);
    if (!targets || !stage || hasRotation || event?.altKey) {
      drawGuides(NO_GUIDES);
      return position;
    }

    const transform = stage.getAbsoluteTransform().copy();
    const point = transform.copy().invert().point(position);
    const threshold = guideUtils.getThreshold(scale);
    const verticalTargets = guideUtils.movesX(anchor) ? targets.vertical : [];
    const horizontalTargets = guideUtils.movesY(anchor) ? targets.horizontal : [];
    const x = guideUtils.snapValue(point.x, verticalTargets, threshold);
    const y = guideUtils.snapValue(point.y, horizontalTargets, threshold);
    drawGuides({ vertical: x.lines, horizontal: y.lines, gaps: [] });
    return transform.point({ x: x.value, y: y.value });
  };

  return { guidesRef, prepareTargets, clearGuides, handleDragStart, handleDragMove, snapAnchor };
};

export { useStageGuides };
