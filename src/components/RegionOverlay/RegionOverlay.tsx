import type { RefObject } from 'react';
import { ui } from '../../content/ui';
import { useRegionDrag } from '../../hooks/useRegionDrag';
import { photoCropUtils } from '../../photo/photoCropUtils';
import { photoRegionUtils } from '../../photo/photoRegionUtils';
import type { CropRect, RegionShape } from '../../photo/photoTypes';
import styles from './RegionOverlay.module.scss';

type RegionOverlayProps = {
  containerRef: RefObject<HTMLElement | null>;
  region: CropRect;
  shape: RegionShape;
  label: string;
  crop: CropRect;
  onPreview: (region: CropRect) => void;
  onCommit: () => void;
};

const RegionOverlay = (props: RegionOverlayProps) => {
  const { containerRef, region, shape, label, crop, onPreview, onCommit } = props;
  const { getHandleProps } = useRegionDrag({ containerRef, region, crop, onPreview, onCommit });
  const handleTexts = ui.photoEditor.cropHandles;
  const rect = photoRegionUtils.toDisplayRect(region, crop);
  const frameStyle = {
    left: `${rect.x * 100}%`,
    top: `${rect.y * 100}%`,
    width: `${rect.width * 100}%`,
    height: `${rect.height * 100}%`,
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.frame} style={frameStyle} data-shape={shape} role="group" aria-label={label}>
        <button type="button" className={styles.move} aria-label={handleTexts.move} {...getHandleProps('move')} />
        {photoCropUtils.CORNER_HANDLES.map((handle) => (
          <button
            key={handle}
            type="button"
            className={styles[handle]}
            aria-label={handleTexts[handle]}
            {...getHandleProps(handle)}
          >
            <span className={styles.dot} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
};

export { RegionOverlay };
