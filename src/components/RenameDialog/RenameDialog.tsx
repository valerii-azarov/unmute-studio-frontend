import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { TITLE_MAX_LENGTH } from '../../content/limits';
import { ui } from '../../content/ui';
import { Dialog } from '../Dialog/Dialog';
import { DialogCloseButton } from '../DialogCloseButton/DialogCloseButton';
import styles from './RenameDialog.module.scss';

type RenameDialogProps = {
  title: string;
  error: string | null;
  isSaving: boolean;
  onSave: (title: string) => void;
  onClose: () => void;
};

const RenameDialog = ({ title, error, isSaving, onSave, onClose }: RenameDialogProps) => {
  const [value, setValue] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const isEmpty = value.trim().length === 0;

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isEmpty && !isSaving) onSave(value);
  };

  return (
    <Dialog title={ui.home.renameDialog.title} onClose={onClose}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.label} htmlFor={inputId}>
          {ui.home.renameDialog.label}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          className={styles.input}
          value={value}
          maxLength={TITLE_MAX_LENGTH}
          enterKeyHint="done"
          onChange={(event) => setValue(event.target.value)}
        />
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.buttons}>
          <DialogCloseButton className={styles.cancel}>{ui.home.cancel}</DialogCloseButton>
          <button type="submit" className={styles.submit} disabled={isEmpty || isSaving}>
            {ui.home.renameDialog.submit}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export { RenameDialog };
