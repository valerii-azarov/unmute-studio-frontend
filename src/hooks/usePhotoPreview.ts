import { useEffect, useRef, type RefObject } from 'react';
import { photoDecorUtils } from '../photo/photoDecorUtils';
import { photoEditUtils } from '../photo/photoEditUtils';
import { photoGeometryUtils } from '../photo/photoGeometryUtils';
import { photoHistogramUtils, type Histogram } from '../photo/photoHistogramUtils';
import { photoRenderer } from '../photo/photoRenderer';
import type { CropRect, PhotoEdits, PhotoSize } from '../photo/photoTypes';
import { useLatestRef } from './useLatestRef';

const MAX_PREVIEW_SIDE = 2048;
const MOVING_SCALE = 0.5;
const MOVING_MIN_SIDE = 480;
const SETTLE_DELAY_MS = 180;

type PhotoPreviewOptions = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  decorRef: RefObject<HTMLCanvasElement | null>;
  originalRef: RefObject<HTMLCanvasElement | null>;
  isSplit: boolean;
  decorUnit: number;
  image: HTMLImageElement;
  edits: PhotoEdits;
  crop: CropRect;
  displaySize: PhotoSize;
  isOriginal: boolean;
  shownMaskId: string | null;
  personMaskVersion: number;
  onHistogram?: (histogram: Histogram) => void;
};

type DecorDrawOptions = {
  decorCanvas: HTMLCanvasElement | null;
  shape: HTMLCanvasElement;
  edits: PhotoEdits;
  size: PhotoSize;
  unit: number;
  pixelRatio: number;
  isHidden: boolean;
};

const drawDecor = ({ decorCanvas, shape, edits, size, unit, pixelRatio, isHidden }: DecorDrawOptions) => {
  if (!decorCanvas) return;

  const decor =
    isHidden || !photoEditUtils.hasDecor(edits)
      ? null
      : photoDecorUtils.draw({ shape, size, decor: edits.decor, unit, pixelRatio });
  decorCanvas.style.display = decor ? 'block' : 'none';
  if (!decor) return;

  decorCanvas.width = decor.canvas.width;
  decorCanvas.height = decor.canvas.height;
  decorCanvas.getContext('2d')?.drawImage(decor.canvas, 0, 0);
  Object.assign(decorCanvas.style, {
    left: `${-decor.padding}px`,
    top: `${-decor.padding}px`,
    width: `${size.width + decor.padding * 2}px`,
    height: `${size.height + decor.padding * 2}px`,
  });
};

type PassOptions = PhotoPreviewOptions & {
  canvas: HTMLCanvasElement;
  isMoving: boolean;
};

const renderPass = (options: PassOptions) => {
  const { canvas, originalRef, isSplit, decorRef, decorUnit, image, edits, crop, displaySize, isOriginal } = options;
  const { isMoving, onHistogram, shownMaskId } = options;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const fullSide = Math.min(MAX_PREVIEW_SIDE, Math.max(displaySize.width, displaySize.height) * pixelRatio);
  const maxSide = isMoving ? Math.max(MOVING_MIN_SIDE, fullSide * MOVING_SCALE) : fullSide;
  const source = { width: image.naturalWidth, height: image.naturalHeight };
  const output = photoGeometryUtils.getOutputSize(source, edits, crop, maxSide);

  photoRenderer.render({ source: image, edits, crop, output, target: canvas, isOriginal, shownMaskId });
  const original = isSplit ? originalRef.current : null;
  if (original) photoRenderer.render({ source: image, edits, crop, output, target: original, isOriginal: true });
  if (isMoving) return;

  drawDecor({
    decorCanvas: decorRef.current,
    shape: canvas,
    edits,
    size: displaySize,
    unit: decorUnit,
    pixelRatio,
    isHidden: isOriginal,
  });
  const histogram = onHistogram && !isOriginal ? photoHistogramUtils.measure(canvas) : null;
  if (histogram) onHistogram?.(histogram);
};

const usePhotoPreview = (options: PhotoPreviewOptions) => {
  const {
    canvasRef,
    decorRef,
    originalRef,
    isSplit,
    decorUnit,
    image,
    edits,
    crop,
    displaySize,
    isOriginal,
    shownMaskId,
    personMaskVersion,
    onHistogram,
  } = options;
  const { width, height } = displaySize;
  const optionsRef = useLatestRef(options);
  const changedAtRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width <= 0 || height <= 0) return;

    const now = performance.now();
    const isMoving = now - changedAtRef.current < SETTLE_DELAY_MS;
    changedAtRef.current = now;
    const frame = requestAnimationFrame(() => renderPass({ ...optionsRef.current, canvas, isMoving }));
    const settle = isMoving
      ? window.setTimeout(() => renderPass({ ...optionsRef.current, canvas, isMoving: false }), SETTLE_DELAY_MS)
      : undefined;

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
    };
  }, [
    canvasRef,
    decorRef,
    originalRef,
    isSplit,
    decorUnit,
    image,
    edits,
    crop,
    width,
    height,
    isOriginal,
    shownMaskId,
    personMaskVersion,
    onHistogram,
    optionsRef,
  ]);
};

export { usePhotoPreview };
