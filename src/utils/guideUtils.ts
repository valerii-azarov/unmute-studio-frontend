import type Konva from 'konva';
import { FORMATS } from '../content/formats';
import type { Format } from '../content/types';

const SNAP_SCREEN_PX = 6;
const FRAME_SIDE = 80;
const POST_FRAME_Y = 72;
const STORY_SAFE_TOP = 190;
const STORY_SAFE_BOTTOM = 250;

type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type GuideTargets = {
  vertical: number[];
  horizontal: number[];
};

type Snap = {
  delta: number;
  line: number;
};

type ActiveGuides = {
  vertical: number[];
  horizontal: number[];
};

const getCanvasTargets = (format: Format): GuideTargets => {
  const { width, height } = FORMATS[format];
  const top = format === 'story' ? STORY_SAFE_TOP : POST_FRAME_Y;
  const bottom = format === 'story' ? STORY_SAFE_BOTTOM : POST_FRAME_Y;
  return {
    vertical: [0, FRAME_SIDE, width / 2, width - FRAME_SIDE, width],
    horizontal: [0, top, height / 2, height - bottom, height],
  };
};

const getEdgesX = (box: Box) => [box.x, box.x + box.width / 2, box.x + box.width];

const getEdgesY = (box: Box) => [box.y, box.y + box.height / 2, box.y + box.height];

const collectTargets = (stage: Konva.Stage, format: Format, excludeId: string): GuideTargets => {
  const targets = getCanvasTargets(format);
  const layer = stage.getLayers()[0];
  stage.find('.element').forEach((node) => {
    if (node.id() === excludeId || !node.isVisible()) return;
    const box = node.getClientRect({ relativeTo: layer });
    targets.vertical.push(...getEdgesX(box));
    targets.horizontal.push(...getEdgesY(box));
  });
  return targets;
};

const findSnap = (values: number[], targets: number[], threshold: number): Snap | null => {
  let best: Snap | null = null;
  values.forEach((value) => {
    targets.forEach((target) => {
      const delta = target - value;
      if (Math.abs(delta) <= threshold && (!best || Math.abs(delta) < Math.abs(best.delta)))
        best = { delta, line: target };
    });
  });
  return best;
};

const getThreshold = (scale: number) => {
  return SNAP_SCREEN_PX / Math.max(scale, 0.01);
};

const guideUtils = {
  getEdgesX,
  getEdgesY,
  collectTargets,
  findSnap,
  getThreshold,
};

export { guideUtils, type ActiveGuides, type Box, type GuideTargets };
