import Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useRef, type RefObject } from 'react';
import type { Format } from '../content/types';
import { designTokens } from '../design/designTokens';
import { guideUtils, type ActiveGuides, type GuideTargets } from '../utils/guideUtils';

const GUIDE_STROKE = 1;
const GUIDE_DASH = [6, 4];

type StageGuidesOptions = {
  stageRef: RefObject<Konva.Stage | null>;
  transformerRef: RefObject<Konva.Transformer | null>;
  format: Format;
  width: number;
  height: number;
  scale: number;
  rotation: number;
};

const createGuideLine = (points: number[], scale: number) => {
  return new Konva.Line({
    points,
    stroke: designTokens.PALETTES.dark.lime,
    strokeWidth: GUIDE_STROKE / scale,
    dash: GUIDE_DASH.map((length) => length / scale),
    listening: false,
  });
};

const useStageGuides = ({ stageRef, transformerRef, format, width, height, scale, rotation }: StageGuidesOptions) => {
  const guidesRef = useRef<Konva.Group>(null);
  const targetsRef = useRef<GuideTargets | null>(null);

  const drawGuides = (guides: ActiveGuides | null) => {
    const group = guidesRef.current;
    if (!group) return;

    group.destroyChildren();
    guides?.vertical.forEach((x) => group.add(createGuideLine([x, 0, x, height], scale)));
    guides?.horizontal.forEach((y) => group.add(createGuideLine([0, y, width, y], scale)));
    group.getLayer()?.batchDraw();
  };

  const prepareTargets = (id: string) => {
    const stage = stageRef.current;
    targetsRef.current = stage ? guideUtils.collectTargets(stage, format, id) : null;
  };

  const clearGuides = () => {
    targetsRef.current = null;
    drawGuides(null);
  };

  const handleDragStart = (event: KonvaEventObject<DragEvent>) => {
    if (event.target.hasName('element')) prepareTargets(event.target.id());
  };

  const handleDragMove = (event: KonvaEventObject<DragEvent>) => {
    const node = event.target;
    const targets = targetsRef.current;
    const layer = node.getLayer();
    if (!node.hasName('element') || !targets || !layer) return;
    if (event.evt?.altKey) return drawGuides(null);

    const box = node.getClientRect({ relativeTo: layer });
    const threshold = guideUtils.getThreshold(scale);
    const snapX = guideUtils.findSnap(guideUtils.getEdgesX(box), targets.vertical, threshold);
    const snapY = guideUtils.findSnap(guideUtils.getEdgesY(box), targets.horizontal, threshold);
    if (snapX) node.x(node.x() + snapX.delta);
    if (snapY) node.y(node.y() + snapY.delta);
    drawGuides({ vertical: snapX ? [snapX.line] : [], horizontal: snapY ? [snapY.line] : [] });
  };

  const snapAnchor = (_previous: Konva.Vector2d, position: Konva.Vector2d, event?: MouseEvent) => {
    const targets = targetsRef.current;
    const anchor = transformerRef.current?.getActiveAnchor() ?? '';
    const hasRotation = anchor === 'rotater' || guideUtils.isRotated(rotation);
    if (!targets || hasRotation || event?.altKey) {
      drawGuides(null);
      return position;
    }

    const threshold = guideUtils.getThreshold(scale);
    const verticalTargets = guideUtils.movesX(anchor) ? targets.vertical : [];
    const horizontalTargets = guideUtils.movesY(anchor) ? targets.horizontal : [];
    const x = guideUtils.snapValue(position.x / scale, verticalTargets, threshold);
    const y = guideUtils.snapValue(position.y / scale, horizontalTargets, threshold);
    drawGuides({ vertical: x.lines, horizontal: y.lines });
    return { x: x.value * scale, y: y.value * scale };
  };

  return { guidesRef, prepareTargets, clearGuides, handleDragStart, handleDragMove, snapAnchor };
};

export { useStageGuides };
