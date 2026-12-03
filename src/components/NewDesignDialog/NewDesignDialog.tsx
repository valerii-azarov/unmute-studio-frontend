import { useState } from 'react';
import { FORMATS } from '../../content/formats';
import { TEMPLATES } from '../../content/templates';
import type { Format, TemplateId } from '../../content/types';
import { ui } from '../../content/ui';
import { Dialog } from '../Dialog/Dialog';
import { DialogCloseButton } from '../DialogCloseButton/DialogCloseButton';
import { Segmented } from '../Segmented/Segmented';
import styles from './NewDesignDialog.module.scss';

const FORMAT_OPTIONS = Object.values(FORMATS).map((format) => ({ value: format.id, label: format.label }));

type NewDesignDialogProps = {
  initialTemplate?: TemplateId;
  origin?: HTMLElement | null;
  error: string | null;
  isCreating: boolean;
  onCreate: (options: { template: TemplateId; format: Format }) => void;
  onClose: () => void;
};

const NewDesignDialog = ({ initialTemplate, origin, error, isCreating, onCreate, onClose }: NewDesignDialogProps) => {
  const [template, setTemplate] = useState<TemplateId>(initialTemplate ?? TEMPLATES[0].id);
  const [format, setFormat] = useState<Format>('post');

  return (
    <Dialog title={ui.home.createDialog.title} origin={origin} onClose={onClose}>
      <div className={styles.body}>
        <div className={styles.field}>
          <span className={styles.label}>{ui.home.createDialog.template}</span>
          <div className={styles.templates} role="radiogroup" aria-label={ui.home.createDialog.template}>
            {TEMPLATES.map((item, index) => {
              const isActive = item.id === template;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={isActive ? styles.templateActive : styles.template}
                  onClick={() => setTemplate(item.id)}
                >
                  <span className={styles.templateNumber}>{String(index + 1).padStart(2, '0')}</span>
                  <span className={styles.templateText}>
                    <span className={styles.templateName}>{ui.freeMode.templates[item.id]}</span>
                    <span className={styles.templateDescription}>{item.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <Segmented label={ui.home.createDialog.format} value={format} options={FORMAT_OPTIONS} onChange={setFormat} />

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.buttons}>
          <DialogCloseButton className={styles.cancel}>{ui.home.cancel}</DialogCloseButton>
          <button
            type="button"
            className={styles.submit}
            disabled={isCreating}
            onClick={() => onCreate({ template, format })}
          >
            {isCreating ? ui.home.createDialog.busy : ui.home.createDialog.submit}
          </button>
        </div>
      </div>
    </Dialog>
  );
};

export { NewDesignDialog };
