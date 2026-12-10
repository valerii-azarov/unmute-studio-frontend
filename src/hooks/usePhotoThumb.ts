import { useEffect, useRef } from 'react';
import { photoEditUtils } from '../photo/photoEditUtils';
import { photoGeometryUtils } from '../photo/photoGeometryUtils';
import { DEFAULT_EDITS } from '../photo/photoPresets';
import { photoRenderer } from '../photo/photoRenderer';
import type { PhotoStyle } from '../photo/photoTypes';

const THUMB_SIDE = 160;

const usePhotoThumb = (image: HTMLImageElement, style: PhotoStyle) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const edits = photoEditUtils.withStyle(DEFAULT_EDITS, style);
    const source = { width: image.naturalWidth, height: image.naturalHeight };
    const output = photoGeometryUtils.getOutputSize(source, edits, edits.crop, THUMB_SIDE);
    photoRenderer.render({ source: image, edits, output, target: canvas });
  }, [image, style]);

  return canvasRef;
};

export { usePhotoThumb };
