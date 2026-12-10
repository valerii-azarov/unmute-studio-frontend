import { ui } from '../../content/ui';
import type { ImageElement } from '../../design/types';
import { usePhotoSave } from '../../hooks/usePhotoSave';
import type { PhotoFileType } from '../../photo/photoExportUtils';
import styles from './PhotoSaveActions.module.scss';

const FILE_TYPES: PhotoFileType[] = ['jpeg', 'png'];

type PhotoSaveActionsProps = {
  element: ImageElement;
};

const PhotoSaveActions = ({ element }: PhotoSaveActionsProps) => {
  const { savingType, hasError, save } = usePhotoSave(element);
  const texts = ui.photoEditor.save;
  const isSaving = savingType !== null;

  return (
    <div className={styles.save}>
      <span className={styles.label}>{texts.label}</span>
      <div className={styles.buttons} role="group" aria-label={texts.label}>
        {FILE_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            className={styles.button}
            disabled={isSaving}
            aria-busy={savingType === type}
            onClick={() => save(type)}
          >
            {savingType === type ? texts.saving : texts.types[type]}
          </button>
        ))}
      </div>
      <p className={hasError ? styles.error : styles.hint} role={hasError ? 'alert' : undefined}>
        {hasError ? texts.error : texts.hint}
      </p>
    </div>
  );
};

export { PhotoSaveActions };
