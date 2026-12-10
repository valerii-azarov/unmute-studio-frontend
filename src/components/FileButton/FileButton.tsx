import { useId, type ChangeEvent, type ReactNode } from 'react';
import { classNameUtils } from '../../utils/classNameUtils';
import { imageFileUtils, type LoadedImage } from '../../utils/imageFileUtils';
import styles from './FileButton.module.scss';

type FileButtonProps = {
  className?: string;
  children: ReactNode;
  onImage: (image: LoadedImage) => void;
};

const FileButton = ({ className, children, onImage }: FileButtonProps) => {
  const id = useId();

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      onImage(await imageFileUtils.readImage(file));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <label htmlFor={id} className={classNameUtils.join(styles.button, className)}>
      {children}
      <input
        id={id}
        className={styles.input}
        type="file"
        accept={imageFileUtils.IMAGE_ACCEPT}
        onChange={handleChange}
      />
    </label>
  );
};

export { FileButton };
