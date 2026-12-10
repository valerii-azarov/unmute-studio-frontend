import { useRef } from 'react';
import { ui } from '../../content/ui';
import { usePhotoPreview } from '../../hooks/usePhotoPreview';
import { useScaleToFit } from '../../hooks/useScaleToFit';
import { photoGeometryUtils } from '../../photo/photoGeometryUtils';
import type { Histogram } from '../../photo/photoHistogramUtils';
import type { CropRect, PhotoEdits } from '../../photo/photoTypes';
import { CropOverlay } from '../CropOverlay/CropOverlay';
import styles from './PhotoPreview.module.scss';

type PhotoPreviewProps = {
  image: HTMLImageElement;
  edits: PhotoEdits;
  isCropping: boolean;
  isOriginal: boolean;
  cropRatio: number | null;
  onCropPreview: (crop: CropRect) => void;
  onCropCommit: () => void;
  onHistogram?: (histogram: Histogram) => void;
};

const PhotoPreview = (props: PhotoPreviewProps) => {
  const { image, edits, isCropping, isOriginal, cropRatio, onCropPreview, onCropCommit, onHistogram } = props;
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const source = { width: image.naturalWidth, height: image.naturalHeight };
  const view = photoGeometryUtils.getViewSize(source, edits.quarterTurns);
  const crop = isCropping ? photoGeometryUtils.FULL_CROP : edits.crop;
  const contentWidth = crop.width * view.width;
  const contentHeight = crop.height * view.height;
  const scale = useScaleToFit(boxRef, contentWidth, contentHeight);
  const displaySize = { width: contentWidth * scale, height: contentHeight * scale };

  usePhotoPreview({ canvasRef, image, edits, crop, displaySize, isOriginal, onHistogram });

  return (
    <div ref={boxRef} className={styles.box}>
      <div ref={frameRef} className={styles.frame} style={displaySize}>
        <canvas ref={canvasRef} className={styles.canvas} role="img" aria-label={ui.photoEditor.previewLabel} />
        {isCropping && (
          <CropOverlay
            containerRef={frameRef}
            crop={edits.crop}
            view={view}
            straighten={edits.straighten}
            ratio={cropRatio}
            onPreview={onCropPreview}
            onCommit={onCropCommit}
          />
        )}
      </div>
      {isOriginal && <span className={styles.badge}>{ui.photoEditor.original}</span>}
    </div>
  );
};

export { PhotoPreview };
