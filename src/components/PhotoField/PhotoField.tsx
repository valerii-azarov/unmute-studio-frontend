import { useId, useRef } from 'react';
import type { Photo } from '../../content/types';
import { ui } from '../../content/ui';
import { imageFileUtils } from '../../utils/imageFileUtils';
import styles from './PhotoField.module.scss';

const DEFAULT_POSITION_Y = 50;

type PhotoFieldProps = {
  photo: Photo | null;
  onChange: (photo: Photo | null) => void;
};

const PhotoField = ({ photo, onChange }: PhotoFieldProps) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;

    try {
      const image = await imageFileUtils.readImage(file);
      if (photo) URL.revokeObjectURL(photo.url);
      onChange({ url: image.url, positionY: DEFAULT_POSITION_Y });
    } catch (error) {
      console.error(error);
    }
  };

  const handleRemove = () => {
    if (photo) URL.revokeObjectURL(photo.url);
    onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className={styles.field}>
      <span className={styles.label}>{ui.photo.label}</span>
      <input
        ref={inputRef}
        id={id}
        className={styles.fileInput}
        type="file"
        accept={imageFileUtils.IMAGE_ACCEPT}
        onChange={(event) => pick(event.target.files?.[0])}
      />
      {photo ? (
        <div className={styles.row}>
          <img className={styles.thumb} src={photo.url} alt="" />
          <div className={styles.controls}>
            <label className={styles.slider}>
              {ui.photo.framing}
              <input
                className={styles.range}
                type="range"
                min={0}
                max={100}
                value={photo.positionY}
                onChange={(event) => onChange({ ...photo, positionY: Number(event.target.value) })}
              />
            </label>
            <div className={styles.buttons}>
              <label htmlFor={id} className={styles.ghostButton}>
                {ui.photo.replace}
              </label>
              <button type="button" className={styles.ghostButton} onClick={handleRemove}>
                {ui.photo.remove}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label htmlFor={id} className={styles.dropzone}>
          {ui.photo.add}
          <span className={styles.dropzoneHint}>{ui.photo.addHint}</span>
        </label>
      )}
    </div>
  );
};

export { PhotoField };
