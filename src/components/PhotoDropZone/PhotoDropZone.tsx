import { useId, useState, type ChangeEvent, type DragEvent } from 'react';
import { imageFileUtils } from '../../utils/imageFileUtils';
import styles from './PhotoDropZone.module.scss';

type PhotoDropZoneProps = {
  title: string;
  activeTitle: string;
  hint: string;
  onFiles: (files: File[]) => void;
};

const getFiles = (list: FileList | null) => [...(list ?? [])];

const PhotoDropZone = ({ title, activeTitle, hint, onFiles }: PhotoDropZoneProps) => {
  const id = useId();
  const [isOver, setIsOver] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = getFiles(event.target.files);
    event.target.value = '';
    if (files.length) onFiles(files);
  };

  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsOver(true);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsOver(false);
    const files = getFiles(event.dataTransfer.files);
    if (files.length) onFiles(files);
  };

  return (
    <label
      htmlFor={id}
      className={isOver ? styles.zoneActive : styles.zone}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
    >
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 15V4" />
        <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
        <path d="M4 15v5h16v-5" />
      </svg>
      <span className={styles.title}>{isOver ? activeTitle : title}</span>
      <span className={styles.hint}>{hint}</span>
      <input
        id={id}
        className={styles.input}
        type="file"
        multiple
        accept={imageFileUtils.IMAGE_ACCEPT}
        onChange={handleChange}
      />
    </label>
  );
};

export { PhotoDropZone };
