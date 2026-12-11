import { useEffect, type RefObject } from 'react';
import type { PatternId } from '../design/types';
import { patternUtils } from '../utils/patternUtils';

const PREVIEW_TILE = 14;
const PREVIEW_RESOLUTION = 2;

type PatternPreviewOptions = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  id: PatternId | null;
  color: string;
  background: string;
};

const usePatternPreview = ({ canvasRef, id, color, background }: PatternPreviewOptions) => {
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * PREVIEW_RESOLUTION;
    canvas.height = height * PREVIEW_RESOLUTION;
    context.scale(PREVIEW_RESOLUTION, PREVIEW_RESOLUTION);
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
    if (id) patternUtils.fillPattern(context, patternUtils.createTile(id, PREVIEW_TILE, color), width, height);
  }, [canvasRef, id, color, background]);
};

export { usePatternPreview };
