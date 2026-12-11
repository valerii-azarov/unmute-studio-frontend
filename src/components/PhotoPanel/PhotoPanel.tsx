import { useState } from 'react';
import { ui } from '../../content/ui';
import { collageUtils } from '../../design/collageUtils';
import { elementFactory } from '../../design/elementFactory';
import type { CollageLayout } from '../../design/types';
import { photoLibraryUtils } from '../../designs/photoLibraryUtils';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { photoFormUtils } from '../../photo/photoFormUtils';
import type { MaskId } from '../../photo/photoTypes';
import { imageFileUtils, type LoadedImage } from '../../utils/imageFileUtils';
import { photoTransferUtils } from '../../utils/photoTransferUtils';
import { CollageIcon } from '../CollageIcon/CollageIcon';
import { FileButton } from '../FileButton/FileButton';
import { MaskIcon } from '../MaskIcon/MaskIcon';
import { PanelSection } from '../PanelSection/PanelSection';
import { PhotoLibrary } from '../PhotoLibrary/PhotoLibrary';
import { PhotoDropZone } from '../PhotoDropZone/PhotoDropZone';
import { ProMark } from '../ProMark/ProMark';
import { photoPanelUtils } from './utils/photoPanelUtils';
import styles from './PhotoPanel.module.scss';

const TEXTS = ui.freeMode.photoPanel;
const BACKGROUND_INDEX = 0;

const PhotoPanel = () => {
  const { document, addElement, addElements } = useDesign();
  const access = usePlanAccess();
  const [hasError, setHasError] = useState(false);
  const usedPhotos = photoPanelUtils.getUsedPhotos(document);
  const collagePlan = access.can('largeCollages') ? null : access.getRequiredPlan('largeCollages');
  const collages = collageUtils.LAYOUT_ORDER.map((layout) => ({
    layout,
    label: ui.freeMode.frames.layouts[layout],
    lockedPlan: collageUtils.LARGE_LAYOUTS.includes(layout) ? collagePlan : null,
  }));
  const maskPlan = access.can('photoMasks') ? null : access.getRequiredPlan('photoMasks');
  const frames = photoFormUtils.MASK_ORDER.map((mask) => ({
    mask,
    label: ui.photoEditor.form.masks[mask],
    lockedPlan: photoFormUtils.LITE_MASKS.includes(mask) ? maskPlan : null,
  }));

  const handleFiles = async (files: File[]) => {
    const { images, failedCount } = await imageFileUtils.readImages(files);
    setHasError(failedCount > 0);
    if (!images.length) return;

    addElements(elementFactory.createImages(images, document));
    photoLibraryUtils.addImages(images);
  };

  const handleBackground = (image: LoadedImage) => {
    setHasError(false);
    addElement(elementFactory.createBackgroundImage(image, document), { index: BACKGROUND_INDEX });
    photoLibraryUtils.addImages([image]);
  };

  const handleLibraryPhoto = async (id: string) => {
    const image = await photoLibraryUtils.openPhoto(id);
    if (image) addElement(elementFactory.createImage(image, document).element);
  };

  const handleUsedPhoto = async (url: string) => {
    const image = await imageFileUtils.measureUrl(url);
    addElement(elementFactory.createImage(image, document).element);
  };

  const handleFrame = (mask: MaskId, isLocked: boolean) => {
    if (isLocked) access.requestUpgrade('photoMasks');
    else addElement(elementFactory.createFrame(mask, document).element);
  };

  const handleCollage = (layout: CollageLayout, isLocked: boolean) => {
    if (isLocked) access.requestUpgrade('largeCollages');
    else addElements(elementFactory.createCollage(layout, document));
  };

  return (
    <div className={styles.panel}>
      <PanelSection number={TEXTS.upload.number} title={TEXTS.upload.title} hint={TEXTS.privacy}>
        <PhotoDropZone
          title={TEXTS.dropTitle}
          activeTitle={TEXTS.dropActive}
          hint={TEXTS.dropHint}
          onFiles={handleFiles}
        />
        <FileButton className={styles.background} onImage={handleBackground}>
          {TEXTS.background}
        </FileButton>
        {hasError && (
          <p className={styles.error} role="status">
            {TEXTS.error}
          </p>
        )}
      </PanelSection>

      <PhotoLibrary onPick={handleLibraryPhoto} />

      {usedPhotos.length > 0 && (
        <PanelSection number={TEXTS.used.number} title={TEXTS.used.title} hint={TEXTS.used.hint}>
          <div className={styles.photos}>
            {usedPhotos.map((url) => (
              <button
                key={url}
                type="button"
                className={styles.photo}
                aria-label={TEXTS.usedPhoto}
                title={TEXTS.usedPhoto}
                draggable
                onDragStart={(event) => photoTransferUtils.startDrag(event, { kind: 'url', url })}
                onClick={() => handleUsedPhoto(url)}
              >
                <img className={styles.photoImage} src={url} alt="" draggable={false} />
              </button>
            ))}
          </div>
        </PanelSection>
      )}

      <PanelSection number={TEXTS.frames.number} title={TEXTS.frames.title} hint={ui.freeMode.frames.dropHint}>
        <div className={styles.tiles}>
          {frames.map(({ mask, label, lockedPlan }) => (
            <button
              key={mask}
              type="button"
              className={styles.tile}
              data-locked={lockedPlan !== null}
              aria-label={label}
              title={label}
              onClick={() => handleFrame(mask, lockedPlan !== null)}
            >
              <span className={styles.tileIcon}>
                <MaskIcon mask={mask} />
              </span>
              {lockedPlan && <ProMark plan={lockedPlan} className={styles.pro} />}
            </button>
          ))}
        </div>
      </PanelSection>

      <PanelSection number={TEXTS.collages.number} title={TEXTS.collages.title}>
        <div className={styles.tiles}>
          {collages.map(({ layout, label, lockedPlan }) => (
            <button
              key={layout}
              type="button"
              className={styles.tile}
              data-locked={lockedPlan !== null}
              aria-label={label}
              title={label}
              onClick={() => handleCollage(layout, lockedPlan !== null)}
            >
              <span className={styles.tileIcon}>
                <CollageIcon layout={layout} />
              </span>
              {lockedPlan && <ProMark plan={lockedPlan} className={styles.pro} />}
            </button>
          ))}
        </div>
      </PanelSection>
    </div>
  );
};

export { PhotoPanel };
