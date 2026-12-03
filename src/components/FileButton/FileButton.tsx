import { useId, useRef, type ReactNode } from 'react';
import { classNameUtils } from '../../utils/classNameUtils';
import styles from './FileButton.module.scss';

type FileButtonProps = {
  className?: string;
  children: ReactNode;
  onFile: (file: File) => void;
};

const FileButton = ({ className, children, onFile }: FileButtonProps) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <label htmlFor={id} className={classNameUtils.join(styles.button, className)}>
      {children}
      <input
        ref={inputRef}
        id={id}
        className={styles.input}
        type="file"
        accept="image/*"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
          if (inputRef.current) inputRef.current.value = '';
        }}
      />
    </label>
  );
};

export { FileButton };
