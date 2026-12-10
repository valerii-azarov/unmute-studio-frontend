import { useMemo } from 'react';
import { photoEditUtils } from '../photo/photoEditUtils';
import { photoGeometryUtils } from '../photo/photoGeometryUtils';
import { photoRenderer } from '../photo/photoRenderer';
import type { PhotoEdits } from '../photo/photoTypes';

const usePhotoCanvas = (image: HTMLImageElement | null, edits: PhotoEdits | undefined, maxSide: number) => {
  return useMemo(() => {
    if (!image || !edits || photoEditUtils.isDefault(edits)) return image;

    const canvas = document.createElement('canvas');
    const source = { width: image.naturalWidth, height: image.naturalHeight };
    const output = photoGeometryUtils.getOutputSize(source, edits, edits.crop, maxSide);
    photoRenderer.render({ source: image, edits, output, target: canvas });
    return canvas;
  }, [image, edits, maxSide]);
};

export { usePhotoCanvas };
