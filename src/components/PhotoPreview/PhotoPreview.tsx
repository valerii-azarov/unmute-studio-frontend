import { useRef, useSyncExternalStore } from 'react';
import { ui } from '../../content/ui';
import { usePhotoPreview } from '../../hooks/usePhotoPreview';
import { useScaleToFit } from '../../hooks/useScaleToFit';
import { photoGeometryUtils } from '../../photo/photoGeometryUtils';
import type { PhotoFxTools } from '../../hooks/usePhotoFx';
import type { PhotoMasks } from '../../hooks/usePhotoMasks';
import type { PhotoRetouchTools } from '../../hooks/usePhotoRetouch';
import { photoPersonMaskStore } from '../../photo/photoPersonMaskStore';
import { photoColorPickUtils, type PickedColor } from '../../photo/photoColorPickUtils';
import type { Point } from '../../photo/photoGeometryUtils';
import type { Histogram } from '../../photo/photoHistogramUtils';
import type { CropRect, PhotoEdits, PhotoRegion } from '../../photo/photoTypes';
import { ColorPickOverlay } from '../ColorPickOverlay/ColorPickOverlay';
import { CompareDivider } from '../CompareDivider/CompareDivider';
import { CropOverlay } from '../CropOverlay/CropOverlay';
import { MaskOverlay } from '../MaskOverlay/MaskOverlay';
import { RegionOverlay } from '../RegionOverlay/RegionOverlay';
import { SpotOverlay } from '../SpotOverlay/SpotOverlay';
import styles from './PhotoPreview.module.scss';

type PhotoPreviewProps = {
  image: HTMLImageElement;
  edits: PhotoEdits;
  isCropping: boolean;
  isOriginal: boolean;
  isSplit: boolean;
  cropRatio: number | null;
  onCropPreview: (crop: CropRect) => void;
  onCropCommit: () => void;
  onHistogram?: (histogram: Histogram) => void;
  elementWidth: number;
  region: PhotoRegion | null;
  onRegionPreview: (region: PhotoRegion) => void;
  onRegionCommit: () => void;
  masks: PhotoMasks | null;
  onPickColor?: (color: PickedColor) => void;
  focus?: PhotoFxTools | null;
  retouch?: PhotoRetouchTools | null;
};

const PhotoPreview = (props: PhotoPreviewProps) => {
  const { image, edits, isCropping, isOriginal, cropRatio, onCropPreview, onCropCommit, onHistogram } = props;
  const { elementWidth, region, onRegionPreview, onRegionCommit, masks, onPickColor, focus, retouch } = props;
  const isSplit = props.isSplit && !isCropping && !isOriginal;
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const decorRef = useRef<HTMLCanvasElement>(null);
  const originalRef = useRef<HTMLCanvasElement>(null);
  const source = { width: image.naturalWidth, height: image.naturalHeight };
  const view = photoGeometryUtils.getViewSize(source, edits.quarterTurns);
  const crop = isCropping ? photoGeometryUtils.FULL_CROP : edits.crop;
  const contentWidth = crop.width * view.width;
  const contentHeight = crop.height * view.height;
  const scale = useScaleToFit(boxRef, contentWidth, contentHeight);
  const displaySize = { width: contentWidth * scale, height: contentHeight * scale };

  const decorUnit = displaySize.width / Math.max(elementWidth, 1);
  const viewLongSide = Math.max(view.width, view.height) * scale;
  const activeMask = isCropping || isOriginal ? null : (masks?.active ?? null);
  const personMaskVersion = useSyncExternalStore(photoPersonMaskStore.subscribe, photoPersonMaskStore.getVersion);
  const shownMaskId = masks?.isShown ? (masks.activeId ?? null) : null;

  const handlePick = (share: Point) => {
    const canvas = canvasRef.current;
    const color = canvas ? photoColorPickUtils.readColor(canvas, share.x, share.y) : null;
    if (color) onPickColor?.(color);
  };

  const handleRegionPreview = (rect: CropRect) => {
    if (region) onRegionPreview({ ...region, ...rect });
  };

  usePhotoPreview({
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
  });

  return (
    <div ref={boxRef} className={styles.box}>
      <div ref={frameRef} className={styles.frame} style={displaySize}>
        <canvas ref={decorRef} className={styles.decor} aria-hidden="true" />
        <canvas ref={canvasRef} className={styles.canvas} role="img" aria-label={ui.photoEditor.previewLabel} />
        {isSplit && <CompareDivider containerRef={frameRef} originalRef={originalRef} />}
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
        {region && !isCropping && (
          <RegionOverlay
            containerRef={frameRef}
            region={region}
            shape={region.shape}
            label={ui.photoEditor.effects.regionFrame}
            crop={edits.crop}
            onPreview={handleRegionPreview}
            onCommit={onRegionCommit}
          />
        )}
        {onPickColor && !isCropping && !isOriginal && <ColorPickOverlay onPick={handlePick} />}
        {focus && !isCropping && !isOriginal && (
          <RegionOverlay
            containerRef={frameRef}
            region={focus.fx.focusArea}
            shape="ellipse"
            label={ui.photoEditor.fx.focusArea}
            crop={edits.crop}
            onPreview={focus.previewFocusArea}
            onCommit={focus.commit}
          />
        )}
        {retouch && !isCropping && !isOriginal && (
          <SpotOverlay
            containerRef={frameRef}
            tools={retouch}
            crop={edits.crop}
            size={displaySize}
            viewLongSide={viewLongSide}
          />
        )}
        {activeMask && masks && (
          <MaskOverlay
            containerRef={frameRef}
            mask={activeMask}
            masks={masks}
            crop={edits.crop}
            size={displaySize}
            viewLongSide={viewLongSide}
          />
        )}
      </div>
      {isOriginal && <span className={styles.badge}>{ui.photoEditor.original}</span>}
    </div>
  );
};

export { PhotoPreview };
