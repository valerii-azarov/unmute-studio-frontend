import { useRef } from 'react';
import { ui } from '../../content/ui';
import { useClickOutside } from '../../hooks/useClickOutside';
import styles from './PhotoShortcuts.module.scss';

type PhotoShortcutsProps = {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
};

const PhotoShortcuts = ({ isOpen, onToggle, onClose }: PhotoShortcutsProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const texts = ui.photoEditor.shortcuts;

  useClickOutside(rootRef, onClose, isOpen);

  return (
    <div ref={rootRef} className={styles.shortcuts}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={isOpen}
        aria-label={texts.label}
        title={texts.label}
        onClick={onToggle}
      >
        ?
      </button>
      {isOpen && (
        <dl className={styles.list} aria-label={texts.label}>
          {texts.items.map(({ keys, action }) => (
            <div key={action} className={styles.row}>
              <dt className={styles.keys}>
                {keys.map((key) => (
                  <kbd key={key} className={styles.key}>
                    {key}
                  </kbd>
                ))}
              </dt>
              <dd className={styles.action}>{action}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
};

export { PhotoShortcuts };
