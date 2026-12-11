import { useState } from 'react';
import { ui } from '../../content/ui';
import { photoLibraryUtils } from '../../designs/photoLibraryUtils';
import { usePhotoLibrary } from '../../hooks/usePhotoLibrary';
import { photoTransferUtils } from '../../utils/photoTransferUtils';
import { PanelSection } from '../PanelSection/PanelSection';
import styles from './PhotoLibrary.module.scss';

const TEXTS = ui.freeMode.photoPanel.library;
const PREVIEW_COUNT = 9;

type PhotoLibraryProps = {
  onPick: (id: string) => void;
};

const PhotoLibrary = ({ onPick }: PhotoLibraryProps) => {
  const photos = usePhotoLibrary();
  const [isManaging, setIsManaging] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const hasMore = photos.length > PREVIEW_COUNT;
  const shown = isExpanded ? photos : photos.slice(0, PREVIEW_COUNT);
  const isEmpty = photos.length === 0;
  const manageLabel = isManaging ? TEXTS.done : TEXTS.manage;
  const toggleLabel = isExpanded ? TEXTS.showLess : `${TEXTS.showAll} · ${photos.length}`;
  const manageButton = !isEmpty && (
    <button
      type="button"
      className={styles.manage}
      aria-pressed={isManaging}
      onClick={() => setIsManaging(!isManaging)}
    >
      {manageLabel}
    </button>
  );

  const handleRemove = (id: string) => {
    if (photos.length === 1) setIsManaging(false);
    photoLibraryUtils.removePhoto(id).catch((error: unknown) => console.error(error));
  };

  return (
    <PanelSection
      number={TEXTS.number}
      title={TEXTS.title}
      hint={isEmpty ? undefined : TEXTS.hint}
      action={manageButton}
    >
      {isEmpty && <p className={styles.empty}>{TEXTS.empty}</p>}
      {!isEmpty && (
        <div className={styles.grid}>
          {shown.map((photo) => (
            <div key={photo.id} className={styles.cell} data-managing={isManaging}>
              <button
                type="button"
                className={styles.photo}
                aria-label={TEXTS.add}
                title={TEXTS.add}
                disabled={isManaging}
                draggable={!isManaging}
                onDragStart={(event) => photoTransferUtils.startDrag(event, { kind: 'library', id: photo.id })}
                onClick={() => onPick(photo.id)}
              >
                <img className={styles.image} src={photo.thumbUrl} alt="" draggable={false} />
              </button>
              {isManaging && (
                <button
                  type="button"
                  className={styles.remove}
                  aria-label={TEXTS.remove}
                  title={TEXTS.remove}
                  onClick={() => handleRemove(photo.id)}
                >
                  <svg className={styles.removeIcon} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 7l10 10M17 7 7 17" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {hasMore && (
        <button type="button" className={styles.more} onClick={() => setIsExpanded(!isExpanded)}>
          {toggleLabel}
        </button>
      )}
    </PanelSection>
  );
};

export { PhotoLibrary };
