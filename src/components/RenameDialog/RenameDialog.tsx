import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { TITLE_MAX_LENGTH } from '../../content/limits';
import { ui } from '../../content/ui';
import { Dialog } from '../Dialog/Dialog';
import { DialogCloseButton } from '../DialogCloseButton/DialogCloseButton';
import styles from './RenameDialog.module.scss';

type DialogTexts = {
  title: string;
  label: string;
  submit: string;
};

type RenameDialogProps = {
  title: string;
  texts?: DialogTexts;
  hint?: string;
  error: string | null;
  isSaving: boolean;
  onSave: (title: string) => void;
  onClose: () => void;
};

const RenameDialog = (props: RenameDialogProps) => {
  const { title, texts = ui.home.renameDialog, hint, error, isSaving, onSave, onClose } = props;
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
    <Dialog title={texts.title} onClose={onClose}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.label} htmlFor={inputId}>
          {texts.label}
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
        {hint && <p className={styles.hint}>{hint}</p>}
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.buttons}>
          <DialogCloseButton className={styles.cancel}>{ui.home.cancel}</DialogCloseButton>
          <button type="submit" className={styles.submit} disabled={isEmpty || isSaving}>
            {texts.submit}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export { RenameDialog };
