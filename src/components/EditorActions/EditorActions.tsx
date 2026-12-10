import { useRef, useState } from 'react';
import { ui } from '../../content/ui';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useDesign } from '../../hooks/useDesign';
import type { ExportKind } from '../../utils/stageExportUtils';
import { DownloadMenu } from '../DownloadMenu/DownloadMenu';
import styles from './EditorActions.module.scss';

type EditorActionsProps = {
  hasError: boolean;
  isExporting: boolean;
  onDownload: (kind: ExportKind) => void;
};

const EditorActions = ({ hasError, isExporting, onDownload }: EditorActionsProps) => {
  const { canUndo, canRedo, undo, redo, pageCount } = useDesign();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const texts = ui.editorActions;
  const isAllPages = pageCount > 1;
  const idleText = isAllPages ? texts.downloadAll : texts.download;
  const downloadText = isExporting ? ui.download.busy : idleText;
  const downloadLabel = isAllPages ? `${texts.downloadAllLabel}: ${pageCount}` : texts.downloadLabel;

  useClickOutside(menuRef, () => setIsMenuOpen(false), isMenuOpen);

  const handleSelect = (kind: ExportKind) => {
    setIsMenuOpen(false);
    onDownload(kind);
  };

  return (
    <div className={styles.actions}>
      <div className={styles.history}>
        <button
          type="button"
          className={styles.iconButton}
          disabled={!canUndo}
          onClick={undo}
          aria-label={texts.undo}
          title={texts.undo}
        >
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
          </svg>
        </button>
        <button
          type="button"
          className={styles.iconButton}
          disabled={!canRedo}
          onClick={redo}
          aria-label={texts.redo}
          title={texts.redo}
        >
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="m15 14 5-5-5-5" />
            <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
          </svg>
        </button>
      </div>
      <div ref={menuRef} className={styles.downloadWrap}>
        <button
          type="button"
          className={styles.download}
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          disabled={isExporting}
          data-busy={isExporting}
          aria-label={downloadLabel}
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
        >
          <svg className={styles.downloadIcon} viewBox="0 0 16 16" aria-hidden="true">
            <path className={styles.arrow} d="M8 2v8M4.5 6.5 8 10l3.5-3.5" />
            <path d="M2.5 11.5v2h11v-2" />
          </svg>
          <span className={styles.downloadText}>{downloadText}</span>
        </button>
        {isMenuOpen && <DownloadMenu pageCount={pageCount} onSelect={handleSelect} />}
      </div>
      {hasError && (
        <p className={styles.error} role="alert">
          {ui.download.error}
        </p>
      )}
    </div>
  );
};

export { EditorActions };
