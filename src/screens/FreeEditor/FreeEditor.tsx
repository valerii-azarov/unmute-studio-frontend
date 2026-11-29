import type Konva from 'konva';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { DesignStage } from '../../components/DesignStage/DesignStage';
import { ConfirmDialog } from '../../components/ConfirmDialog/ConfirmDialog';
import { DownloadBar } from '../../components/DownloadBar/DownloadBar';
import { FreeEditorPanel } from '../../components/FreeEditorPanel/FreeEditorPanel';
import { FORMATS } from '../../content/formats';
import { TEMPLATES } from '../../content/templates';
import type { Format, Photo, TemplateId, Theme, Values } from '../../content/types';
import { ui } from '../../content/ui';
import { DesignProvider } from '../../context/DesignProvider';
import { buildTemplateDocument, rebuildTemplateDocument } from '../../design/templates/templateBuilders';
import { useAutosave } from '../../hooks/useAutosave';
import { useDeleteShortcut } from '../../hooks/useDeleteShortcut';
import { useDesign } from '../../hooks/useDesign';
import { useFontsReady } from '../../hooks/useFontsReady';
import { useHistoryShortcuts } from '../../hooks/useHistoryShortcuts';
import { useRestoredDocument } from '../../hooks/useRestoredDocument';
import { designStorageUtils } from '../../utils/designStorageUtils';
import { stageExportUtils } from '../../utils/stageExportUtils';
import styles from './FreeEditor.module.scss';

const MOBILE_QUERY = '(max-width: 899px)';
const COMPACT_DELAY = 450;

const getTemplatePhoto = (template: TemplateId, photo: Photo | null) => {
  return TEMPLATES.find((item) => item.id === template)?.hasPhoto ? photo : null;
};

type FreeEditorClassNames = {
  stage: string;
  panel: string;
  actions: string;
};

type FreeEditorProps = {
  templateId: TemplateId;
  valuesById: Record<TemplateId, Values>;
  photo: Photo | null;
  format: Format;
  theme: Theme;
  panelHeader: ReactNode;
  classNames: FreeEditorClassNames;
  onTemplateChange: (template: TemplateId) => void;
  onFormatChange: (format: Format) => void;
  onThemeChange: (theme: Theme) => void;
};

const FreeEditor = (props: FreeEditorProps) => {
  const { templateId, valuesById, photo, format, theme, panelHeader, classNames } = props;
  const isFontsReady = useFontsReady();
  const restored = useRestoredDocument(templateId, format);

  if (!isFontsReady || !restored.isReady) {
    return (
      <>
        <section className={classNames.stage} aria-label={ui.previewLabel}>
          <p className={styles.loading}>{ui.freeMode.loading}</p>
        </section>
        <aside className={classNames.panel}>{panelHeader}</aside>
      </>
    );
  }

  return (
    <DesignProvider
      createInitialDocument={() =>
        restored.document ??
        buildTemplateDocument(templateId, {
          values: valuesById[templateId],
          format,
          theme,
          photo: getTemplatePhoto(templateId, photo),
        })
      }
    >
      <FreeEditorContent {...props} />
    </DesignProvider>
  );
};

const FreeEditorContent = ({
  valuesById,
  photo: classicPhoto,
  theme,
  panelHeader,
  classNames,
  onTemplateChange,
  onFormatChange,
  onThemeChange,
}: FreeEditorProps) => {
  const { document, selectedId, editingId, loadId, load, setTheme, select, removeElement, undo, redo } = useDesign();
  const autosave = useAutosave(document, loadId);
  const values = valuesById[document.template];
  const photo = getTemplatePhoto(document.template, classicPhoto);
  const [isRestartOpen, setIsRestartOpen] = useState(false);
  const closeRestart = useCallback(() => setIsRestartOpen(false), []);
  const stageRef = useRef<Konva.Stage>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [hasError, setHasError] = useState(false);
  const hasSelection = selectedId !== null;
  const actionsRef = useRef<HTMLDivElement>(null);
  const [actionsHeight, setActionsHeight] = useState(0);

  useEffect(() => {
    const actions = actionsRef.current;
    if (!actions) return;
    const observer = new ResizeObserver(() => setActionsHeight(actions.offsetHeight));
    observer.observe(actions);
    return () => {
      observer.disconnect();
    };
  }, []);

  const removeSelected = useCallback(() => {
    if (selectedId) removeElement(selectedId);
  }, [selectedId, removeElement]);

  useDeleteShortcut(hasSelection && !editingId, removeSelected);
  useHistoryShortcuts({ isEnabled: !editingId && !isRestartOpen, onUndo: undo, onRedo: redo });

  const hasSyncedThemeRef = useRef(false);
  useEffect(() => {
    if (hasSyncedThemeRef.current) return;
    hasSyncedThemeRef.current = true;
    if (document.theme !== theme) onThemeChange(document.theme);
  }, [document.theme, theme, onThemeChange]);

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

  const changeTheme = (next: Theme) => {
    setTheme(next);
    onThemeChange(next);
  };

  const changeFormat = async (next: Format) => {
    if (next === document.format) return;
    await autosave.flush();
    const stored = await designStorageUtils.loadDocument(document.template, next);
    load(stored ?? rebuildTemplateDocument({ current: document, values, photo, format: next, mode: 'reformat' }));
    onFormatChange(next);
    if (stored && stored.theme !== document.theme) onThemeChange(stored.theme);
  };

  const changeTemplate = async (next: TemplateId) => {
    if (next === document.template) return;
    await autosave.flush();
    const stored = await designStorageUtils.loadDocument(next, document.format);
    const built = buildTemplateDocument(next, {
      values: valuesById[next],
      format: document.format,
      theme: document.theme,
      photo: getTemplatePhoto(next, classicPhoto),
    });
    load(stored ?? built);
    onTemplateChange(next);
    if (stored && stored.theme !== document.theme) onThemeChange(stored.theme);
  };

  const reset = () => {
    load(rebuildTemplateDocument({ current: document, values, photo, format: document.format, mode: 'reset' }));
  };

  const restart = async () => {
    setIsRestartOpen(false);
    await autosave.flush();
    await designStorageUtils.clearDocument(document.template, document.format);
    load(buildTemplateDocument(document.template, { values, photo, format: document.format, theme: document.theme }));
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
        {panelHeader}
        {autosave.hasError && (
          <p className={styles.saveError} role="status">
            {ui.freeMode.storage.saveError}
          </p>
        )}
        <FreeEditorPanel
          onTemplateChange={changeTemplate}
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
