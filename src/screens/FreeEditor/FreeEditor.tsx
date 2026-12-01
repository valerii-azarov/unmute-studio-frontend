import type Konva from 'konva';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DesignStage } from '../../components/DesignStage/DesignStage';
import { ConfirmDialog } from '../../components/ConfirmDialog/ConfirmDialog';
import { DownloadBar } from '../../components/DownloadBar/DownloadBar';
import { FreeEditorPanel } from '../../components/FreeEditorPanel/FreeEditorPanel';
import { FORMATS } from '../../content/formats';
import { TEMPLATES } from '../../content/templates';
import type { Format, TemplateId, Theme, Values } from '../../content/types';
import { ui } from '../../content/ui';
import { DesignProvider } from '../../context/DesignProvider';
import {
  buildTemplateDocument,
  getDocumentPhoto,
  getTemplateValues,
  rebuildTemplateDocument,
} from '../../design/templates/templateBuilders';
import type { DesignDocument, DesignSession, SaveStatus } from '../../design/types';
import { useAuth } from '../../hooks/useAuth';
import { useAutosave } from '../../hooks/useAutosave';
import { useDeleteShortcut } from '../../hooks/useDeleteShortcut';
import { useDesign } from '../../hooks/useDesign';
import { useFontsReady } from '../../hooks/useFontsReady';
import { useHistoryShortcuts } from '../../hooks/useHistoryShortcuts';
import { useOpenedDesign } from '../../hooks/useOpenedDesign';
import { stageExportUtils } from '../../utils/stageExportUtils';
import styles from './FreeEditor.module.scss';

const MOBILE_QUERY = '(max-width: 899px)';
const COMPACT_DELAY = 450;

const getDefaultValues = (template: TemplateId): Values => {
  return { ...(TEMPLATES.find((item) => item.id === template) ?? TEMPLATES[0]).defaults };
};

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
  const getPreview = () => {
    const stage = stageRef.current;
    return stage ? stageExportUtils.renderPreview(stage, FORMATS[document.format]) : null;
  };
  const autosave = useAutosave({ document, loadId, sessionRef, getPreview });
  const [isRestartOpen, setIsRestartOpen] = useState(false);
  const closeRestart = useCallback(() => setIsRestartOpen(false), []);
  const [isExporting, setIsExporting] = useState(false);
  const [hasError, setHasError] = useState(false);
  const hasSelection = selectedId !== null;
  const actionsRef = useRef<HTMLDivElement>(null);
  const [actionsHeight, setActionsHeight] = useState(0);
  const leaveRef = useRef(autosave.flushBeforeLeave);

  useEffect(() => {
    leaveRef.current = autosave.flushBeforeLeave;
  });

  useEffect(() => {
    onLeaveReady(() => leaveRef.current());
    return () => {
      onLeaveReady(null);
    };
  }, [onLeaveReady]);

  useEffect(() => {
    const actions = actionsRef.current;
    if (!actions) return;
    const observer = new ResizeObserver(() => setActionsHeight(actions.offsetHeight));
    observer.observe(actions);
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    onSaveStatusChange(autosave.status);
  }, [autosave.status, onSaveStatusChange]);

  useEffect(() => {
    return () => {
      onSaveStatusChange(null);
    };
  }, [onSaveStatusChange]);

  const removeSelected = useCallback(() => {
    if (selectedId) removeElement(selectedId);
  }, [selectedId, removeElement]);

  useDeleteShortcut(hasSelection && !editingId, removeSelected);
  useHistoryShortcuts({ isEnabled: !editingId && !isRestartOpen, onUndo: undo, onRedo: redo });

  const [isCompact, setIsCompact] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        setIsCompact(hasSelection);
        if (hasSelection && window.matchMedia(MOBILE_QUERY).matches) window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      hasSelection ? COMPACT_DELAY : 0,
    );
    return () => {
      window.clearTimeout(timer);
    };
  }, [hasSelection]);

  const loadAndSave = (next: DesignDocument) => {
    sessionRef.current.pendingSync = true;
    load(next);
  };

  const changeTheme = (next: Theme) => {
    setTheme(next);
  };

  const changeFormat = (next: Format) => {
    if (next === document.format) return;
    loadAndSave(
      rebuildTemplateDocument({
        current: document,
        values: getDefaultValues(document.template),
        photo: getDocumentPhoto(document),
        format: next,
        mode: 'reformat',
      }),
    );
  };

  const reset = () => {
    loadAndSave(
      rebuildTemplateDocument({
        current: document,
        values: getTemplateValues(document, getDefaultValues(document.template)),
        photo: getDocumentPhoto(document),
        format: document.format,
        mode: 'reset',
      }),
    );
  };

  const restart = async () => {
    setIsRestartOpen(false);
    await autosave.flush();
    loadAndSave(
      buildTemplateDocument(document.template, {
        values: getDefaultValues(document.template),
        photo: null,
        format: document.format,
        theme: document.theme,
      }),
    );
  };

  const download = async () => {
    const stage = stageRef.current;
    if (!stage || isExporting) return;

    setIsExporting(true);
    setHasError(false);
    select(null);
    try {
      const { width, height } = FORMATS[document.format];
      const date = new Date().toISOString().slice(0, 10);
      const filename = `${ui.filePrefix}-${document.template}-${document.format}-${date}.png`;
      await stageExportUtils.exportStagePng(stage, { width, height, filename });
    } catch (error) {
      console.error(error);
      setHasError(true);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <section className={classNames.stage} aria-label={ui.previewLabel}>
        <DesignStage stageRef={stageRef} isCompact={hasSelection && isCompact} />
      </section>

      <aside className={classNames.panel} style={{ '--actions-height': `${actionsHeight}px` }}>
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
          onFormatChange={changeFormat}
          onThemeChange={changeTheme}
          onReset={reset}
          onRestart={() => setIsRestartOpen(true)}
        />
      </aside>

      <div ref={actionsRef} className={classNames.actions}>
        <DownloadBar hasOverflow={false} hasError={hasError} isExporting={isExporting} onDownload={download} />
      </div>

      {isRestartOpen && (
        <ConfirmDialog
          title={ui.freeMode.storage.restartTitle}
          text={ui.freeMode.storage.restartText}
          confirmLabel={ui.freeMode.storage.restartConfirm}
          cancelLabel={ui.freeMode.storage.cancel}
          onConfirm={restart}
          onCancel={closeRestart}
        />
      )}
    </>
  );
};

export { FreeEditor };
