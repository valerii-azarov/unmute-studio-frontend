import { useId, type ChangeEvent, type ReactNode } from 'react';
import { classNameUtils } from '../../utils/classNameUtils';
import styles from './FileButton.module.scss';

type FileButtonProps = {
  className?: string;
  children: ReactNode;
  onFile: (file: File) => void;
};

const FileButton = ({ className, children, onFile }: FileButtonProps) => {
  const id = useId();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onFile(file);
    event.target.value = '';
  };

  return (
    <label htmlFor={id} className={classNameUtils.join(styles.button, className)}>
      {children}
      <input id={id} className={styles.input} type="file" accept="image/*" onChange={handleChange} />
    </label>
  );
};

export { FileButton };
