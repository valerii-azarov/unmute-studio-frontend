import { ui } from '../../content/ui';
import type { ElementPatch, TextElement } from '../../design/types';
import { photoLibraryUtils } from '../../designs/photoLibraryUtils';
import { usePhotoLibrary } from '../../hooks/usePhotoLibrary';
import type { LoadedImage } from '../../utils/imageFileUtils';
import { FileButton } from '../FileButton/FileButton';
import styles from './TextPhotoFill.module.scss';

const TEXTS = ui.freeMode.textPhotoFill;
const RECENT_COUNT = 5;

type TextPhotoFillProps = {
  element: TextElement;
  onChange: (patch: ElementPatch) => void;
};

const TextPhotoFill = ({ element, onChange }: TextPhotoFillProps) => {
  const recent = usePhotoLibrary().slice(0, RECENT_COUNT);
  const hasPhoto = Boolean(element.photoFill);
  const uploadLabel = hasPhoto ? TEXTS.replace : TEXTS.add;

  const handleUpload = (image: LoadedImage) => {
    onChange({ photoFill: image.url });
    photoLibraryUtils.addImages([image]);
  };

  const handleRecent = async (id: string) => {
    const image = await photoLibraryUtils.openPhoto(id);
    if (image) onChange({ photoFill: image.url });
  };

  return (
    <section className={styles.fill} aria-label={TEXTS.title}>
      <span className={styles.label}>{TEXTS.title}</span>
      {recent.length > 0 && (
        <div className={styles.recent}>
          {recent.map((photo) => (
            <button
              key={photo.id}
              type="button"
              className={styles.photo}
              aria-label={TEXTS.pick}
              title={TEXTS.pick}
              onClick={() => handleRecent(photo.id)}
            >
              <img className={styles.image} src={photo.thumbUrl} alt="" draggable={false} />
            </button>
          ))}
        </div>
      )}
      <div className={styles.actions}>
        <FileButton className={styles.button} onImage={handleUpload}>
          {uploadLabel}
        </FileButton>
        {hasPhoto && (
          <button type="button" className={styles.button} onClick={() => onChange({ photoFill: undefined })}>
            {TEXTS.remove}
          </button>
        )}
      </div>
      <p className={styles.hint}>{TEXTS.hint}</p>
    </section>
  );
};

export { TextPhotoFill };
