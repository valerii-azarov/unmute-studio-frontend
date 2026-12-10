import { useMemo } from 'react';
import { photoEditUtils } from '../photo/photoEditUtils';
import { photoGeometryUtils } from '../photo/photoGeometryUtils';
import { photoRenderer } from '../photo/photoRenderer';
import type { PhotoEdits } from '../photo/photoTypes';

const usePhotoCanvas = (image: HTMLImageElement | null, edits: PhotoEdits | undefined, maxSide: number) => {
  return useMemo(() => {
    const normalized = photoEditUtils.normalize(edits);
    if (!image || !photoEditUtils.needsProcessing(normalized)) return image;

    const canvas = document.createElement('canvas');
    const source = { width: image.naturalWidth, height: image.naturalHeight };
    const output = photoGeometryUtils.getOutputSize(source, normalized, normalized.crop, maxSide);
    photoRenderer.render({ source: image, edits: normalized, output, target: canvas });
    return canvas;
  }, [image, edits, maxSide]);
};

export { usePhotoCanvas };
