import type { RefObject } from 'react';
import { ui } from '../../content/ui';
import type { PhotoMasks } from '../../hooks/usePhotoMasks';
import type { CropRect, MaskLine, PhotoMask, PhotoSize } from '../../photo/photoTypes';
import { BrushMaskOverlay } from '../BrushMaskOverlay/BrushMaskOverlay';
import { LineMaskOverlay } from '../LineMaskOverlay/LineMaskOverlay';
import { RegionOverlay } from '../RegionOverlay/RegionOverlay';

type MaskOverlayProps = {
  containerRef: RefObject<HTMLElement | null>;
  mask: PhotoMask;
  masks: PhotoMasks;
  crop: CropRect;
  size: PhotoSize;
  viewLongSide: number;
};

const MaskOverlay = ({ containerRef, mask, masks, crop, size, viewLongSide }: MaskOverlayProps) => {
  const handleAreaPreview = (area: CropRect) => masks.preview({ ...mask, area });
  const handleLinePreview = (line: MaskLine) => masks.preview({ ...mask, line });

  if (mask.kind === 'brush') {
    return (
      <BrushMaskOverlay
        crop={crop}
        diameter={masks.brushSize * viewLongSide}
        isErasing={masks.isErasing}
        onStart={masks.startStroke}
        onMove={masks.extendStroke}
        onEnd={masks.commit}
      />
    );
  }

  if (mask.kind === 'linear') {
    return (
      <LineMaskOverlay
        containerRef={containerRef}
        line={mask.line}
        crop={crop}
        size={size}
        onPreview={handleLinePreview}
        onCommit={masks.commit}
      />
    );
  }

  return (
    <RegionOverlay
      containerRef={containerRef}
      region={mask.area}
      shape="ellipse"
      label={ui.photoEditor.masks.kinds.radial}
      crop={crop}
      onPreview={handleAreaPreview}
      onCommit={masks.commit}
    />
  );
};

export { MaskOverlay };
