import type { PointerEvent, RefObject } from 'react';
import { ui } from '../../content/ui';
import type { PhotoRetouchTools } from '../../hooks/usePhotoRetouch';
import { useSpotSourceDrag } from '../../hooks/useSpotSourceDrag';
import { photoMaskUtils } from '../../photo/photoMaskUtils';
import type { CropRect, PhotoSize } from '../../photo/photoTypes';
import { spotOverlayUtils } from './utils/spotOverlayUtils';
import styles from './SpotOverlay.module.scss';

type SpotOverlayProps = {
  containerRef: RefObject<HTMLElement | null>;
  tools: PhotoRetouchTools;
  crop: CropRect;
  size: PhotoSize;
  viewLongSide: number;
};

const SpotOverlay = ({ containerRef, tools, crop, size, viewLongSide }: SpotOverlayProps) => {
  const texts = ui.photoEditor.retouch;
  const { getSourceProps } = useSpotSourceDrag({
    containerRef,
    crop,
    onPreview: tools.previewSource,
    onCommit: tools.commit,
  });
  const shapes = spotOverlayUtils.getShapes({ retouch: tools.retouch, crop, size, viewLongSide });
  const viewBox = `0 0 ${size.width} ${size.height}`;
  const isAdding = tools.isSpotting && tools.canAddSpot;

  const handleAreaPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const bounds = event.currentTarget.getBoundingClientRect();
    const share = { x: (event.clientX - bounds.left) / bounds.width, y: (event.clientY - bounds.top) / bounds.height };
    tools.addSpot(photoMaskUtils.toViewPoint(share, crop));
  };

  return (
    <div className={styles.overlay}>
      {isAdding && (
        <button
          type="button"
          className={styles.area}
          aria-label={texts.spotArea}
          onPointerDown={handleAreaPointerDown}
        />
      )}
      <svg className={styles.guides} viewBox={viewBox} aria-hidden="true">
        {shapes.map((shape) => {
          const isActive = shape.id === tools.activeSpotId;
          return (
            <g key={shape.id} className={styles.spot} data-active={isActive}>
              {isActive && (
                <>
                  <line
                    className={styles.link}
                    x1={shape.target.x}
                    y1={shape.target.y}
                    x2={shape.source.x}
                    y2={shape.source.y}
                  />
                  <circle className={styles.source} cx={shape.source.x} cy={shape.source.y} r={shape.radius} />
                </>
              )}
              <circle className={styles.target} cx={shape.target.x} cy={shape.target.y} r={shape.radius} />
            </g>
          );
        })}
      </svg>
      {shapes.map((shape) => (
        <button
          key={shape.id}
          type="button"
          className={styles.targetHandle}
          style={spotOverlayUtils.toPosition(shape.target)}
          aria-label={texts.spotTarget}
          aria-pressed={shape.id === tools.activeSpotId}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => tools.selectSpot(shape.id)}
        >
          <span className={styles.targetDot} aria-hidden="true" />
        </button>
      ))}
      {shapes
        .filter((shape) => shape.id === tools.activeSpotId)
        .map((shape) => (
          <button
            key={shape.id}
            type="button"
            className={styles.sourceHandle}
            style={spotOverlayUtils.toPosition(shape.source)}
            aria-label={texts.spotSource}
            {...getSourceProps(shape.id)}
          >
            <span className={styles.sourceDot} aria-hidden="true" />
          </button>
        ))}
    </div>
  );
};

export { SpotOverlay };
