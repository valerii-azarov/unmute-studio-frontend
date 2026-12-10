import { ui } from '../../content/ui';
import type { ExportKind } from '../../utils/stageExportUtils';
import styles from './DownloadMenu.module.scss';

const KINDS: ExportKind[] = ['png', 'jpg', 'transparent', 'pdf'];

type DownloadMenuProps = {
  pageCount: number;
  onSelect: (kind: ExportKind) => void;
};

const DownloadMenu = ({ pageCount, onSelect }: DownloadMenuProps) => {
  const texts = ui.editorActions;
  const note = pageCount > 1 ? `${texts.allPagesNote}: ${pageCount}` : null;

  return (
    <div className={styles.menu} role="menu" aria-label={texts.formatTitle}>
      <div className={styles.head}>
        <span className={styles.title}>{texts.formatTitle}</span>
        {note && <span className={styles.note}>{note}</span>}
      </div>
      {KINDS.map((kind) => (
        <button key={kind} type="button" role="menuitem" className={styles.option} onClick={() => onSelect(kind)}>
          <span className={styles.label}>{texts.formats[kind].label}</span>
          <span className={styles.hint}>{texts.formats[kind].hint}</span>
        </button>
      ))}
    </div>
  );
};

export { DownloadMenu };
