import type Konva from 'konva';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog/ConfirmDialog';
import { DesignStage } from '../../components/DesignStage/DesignStage';
import { DownloadBar } from '../../components/DownloadBar/DownloadBar';
import { FreeEditorPanel } from '../../components/FreeEditorPanel/FreeEditorPanel';
import { FORMATS } from '../../content/formats';
import { ui } from '../../content/ui';
import { DesignProvider } from '../../context/DesignProvider';
import type { DesignSession, SaveStatus } from '../../design/types';
import { useAuth } from '../../hooks/useAuth';
import { useAutosave } from '../../hooks/useAutosave';
import { useDeleteShortcut } from '../../hooks/useDeleteShortcut';
import { useDesign } from '../../hooks/useDesign';
import { useDownload } from '../../hooks/useDownload';
import { useEditorHost } from '../../hooks/useEditorHost';
import { useFontsReady } from '../../hooks/useFontsReady';
import { useHistoryShortcuts } from '../../hooks/useHistoryShortcuts';
import { useMobileSheet } from '../../hooks/useMobileSheet';
import { useOpenedDesign } from '../../hooks/useOpenedDesign';
import { useTemplateActions } from '../../hooks/useTemplateActions';
import { stageExportUtils } from '../../utils/stageExportUtils';
import styles from './FreeEditor.module.scss';

type FreeEditorClassNames = {
  stage: string;
  panel: string;
  actions: string;
};

type FreeEditorProps = {
  designId: string;
  classNames: FreeEditorClassNames;
  onSaveStatusChange: (status: SaveStatus | null) => void;
  onTitleChange: (title: string) => void;
  onLeaveReady: (leave: (() => Promise<void>) | null) => void;
  onHome: () => void;
};

type FreeEditorContentProps = Omit<FreeEditorProps, 'designId'> & {
  initialSession: DesignSession;
};

const FreeEditor = ({ designId, ...props }: FreeEditorProps) => {
  const { classNames, onHome, onTitleChange } = props;
  const { user } = useAuth();
  const isFontsReady = useFontsReady();
  const restored = useOpenedDesign(user?.uid ?? null, designId);
  const opened = restored.opened;
  const title = opened?.session.title ?? '';

  useEffect(() => {
    onTitleChange(title);
  }, [title, onTitleChange]);

  if (!isFontsReady || !restored.isReady) {
    return (
      <section className={classNames.stage} aria-label={ui.previewLabel}>
        <p className={styles.loading}>{ui.freeMode.loading}</p>
      </section>
    );
  }

  if (!opened) {
    return (
      <section className={classNames.stage}>
        <div className={styles.missing}>
          <h1 className={styles.missingTitle}>{ui.home.notFound.title}</h1>
          <p className={styles.missingText}>{ui.home.notFound.text}</p>
          <button type="button" className={styles.missingButton} onClick={onHome}>
            {ui.home.notFound.back}
          </button>
        </div>
      </section>
    );
  }

  return (
    <DesignProvider createInitialDocument={() => opened.document}>
      <FreeEditorContent {...props} initialSession={opened.session} />
    </DesignProvider>
  );
};

const FreeEditorContent = ({
  initialSession,
  classNames,
  onSaveStatusChange,
  onLeaveReady,
}: FreeEditorContentProps) => {
  const { document, selectedId, editingId, loadId, load, setTheme, select, removeElement, undo, redo } = useDesign();
  const sessionRef = useRef(initialSession);
  const stageRef = useRef<Konva.Stage>(null);
  const [isRestartOpen, setIsRestartOpen] = useState(false);
  const closeRestart = useCallback(() => setIsRestartOpen(false), []);
  const hasSelection = selectedId !== null;

  const getPreview = () => {
    const stage = stageRef.current;
    return stage ? stageExportUtils.renderPreview(stage, FORMATS[document.format]) : null;
  };
  const autosave = useAutosave({ document, loadId, sessionRef, getPreview });
  const actions = useTemplateActions({ document, sessionRef, load, flush: autosave.flush });
  const sheet = useMobileSheet(hasSelection);
  const exporter = useDownload(document);
  useEditorHost({ status: autosave.status, leave: autosave.flushBeforeLeave, onSaveStatusChange, onLeaveReady });

  const handleDownload = () => {
    const stage = stageRef.current;
    if (!stage) return;

    select(null);
    exporter.download((options) => stageExportUtils.exportStagePng(stage, options));
  };

  const removeSelected = useCallback(() => {
    if (selectedId) removeElement(selectedId);
  }, [selectedId, removeElement]);

  useDeleteShortcut(hasSelection && !editingId, removeSelected);
  useHistoryShortcuts({ isEnabled: !editingId && !isRestartOpen, onUndo: undo, onRedo: redo });

  const handleRestart = () => {
    setIsRestartOpen(false);
    return actions.restart();
  };

  return (
    <>
      <section className={classNames.stage} aria-label={ui.previewLabel}>
        <DesignStage stageRef={stageRef} isCompact={sheet.isCompact} />
      </section>

      <aside className={classNames.panel} style={{ '--actions-height': `${sheet.actionsHeight}px` }}>
        {autosave.hasLocalError && (
          <p className={styles.saveError} role="status">
            {ui.freeMode.storage.saveError}
          </p>
        )}
        {autosave.status === 'error' && (
          <p className={styles.saveError} role="status">
            {ui.freeMode.storage.cloudError}
          </p>
        )}
        <FreeEditorPanel
          onFormatChange={actions.changeFormat}
          onThemeChange={setTheme}
          onReset={actions.reset}
          onRestart={() => setIsRestartOpen(true)}
        />
      </aside>

      <div ref={sheet.actionsRef} className={classNames.actions}>
        <DownloadBar hasError={exporter.hasError} isExporting={exporter.isExporting} onDownload={handleDownload} />
      </div>

      {isRestartOpen && (
        <ConfirmDialog
          title={ui.freeMode.storage.restartTitle}
          text={ui.freeMode.storage.restartText}
          confirmLabel={ui.freeMode.storage.restartConfirm}
          cancelLabel={ui.freeMode.storage.cancel}
          onConfirm={handleRestart}
          onCancel={closeRestart}
        />
      )}
    </>
  );
};

export { FreeEditor };
