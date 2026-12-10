import { ui } from '../../content/ui';
import type { DesignSession, SaveStatus } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { useFreeEditorWorkspace } from '../../hooks/useFreeEditorWorkspace';
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog';
import { DesignStage } from '../DesignStage/DesignStage';
import { DownloadBar } from '../DownloadBar/DownloadBar';
import { FreeEditorPanel } from '../FreeEditorPanel/FreeEditorPanel';
import { HudFrame } from '../HudFrame/HudFrame';
import { PhotoEditor } from '../PhotoEditor/PhotoEditor';
import styles from './FreeEditorWorkspace.module.scss';

type EditorClassNames = {
  stage: string;
  panel: string;
  actions: string;
};

type FreeEditorWorkspaceProps = {
  initialSession: DesignSession;
  classNames: EditorClassNames;
  onSaveStatusChange: (status: SaveStatus | null) => void;
  onLeaveReady: (leave: (() => Promise<void>) | null) => void;
};

const FreeEditorWorkspace = ({ classNames, ...options }: FreeEditorWorkspaceProps) => {
  const { setTheme } = useDesign();
  const workspace = useFreeEditorWorkspace(options);
  const { autosave, actions, sheet, exporter } = workspace;
  const storageTexts = ui.freeMode.storage;

  return (
    <>
      <section className={classNames.stage} aria-label={ui.previewLabel}>
        <HudFrame className={styles.stageFrame} />
        <DesignStage stageRef={workspace.stageRef} isCompact={sheet.isCompact} />
      </section>

      <aside className={classNames.panel} style={{ '--actions-height': `${sheet.actionsHeight}px` }}>
        {autosave.hasLocalError && (
          <p className={styles.saveError} role="status">
            {storageTexts.saveError}
          </p>
        )}
        {autosave.status === 'error' && (
          <p className={styles.saveError} role="status">
            {storageTexts.cloudError}
          </p>
        )}
        <FreeEditorPanel
          onFormatChange={actions.changeFormat}
          onThemeChange={setTheme}
          onReset={actions.reset}
          onRestart={workspace.openRestart}
        />
      </aside>

      <div ref={sheet.actionsRef} className={classNames.actions}>
        <DownloadBar hasError={exporter.hasError} isExporting={exporter.isExporting} onDownload={workspace.download} />
      </div>

      {workspace.editedPhoto && (
        <PhotoEditor
          key={workspace.editedPhoto.id}
          element={workspace.editedPhoto}
          onDone={workspace.finishPhotoEditing}
          onCancel={workspace.cancelPhotoEditing}
        />
      )}

      {workspace.isRestartOpen && (
        <ConfirmDialog
          title={storageTexts.restartTitle}
          text={storageTexts.restartText}
          confirmLabel={storageTexts.restartConfirm}
          cancelLabel={storageTexts.cancel}
          onConfirm={workspace.confirmRestart}
          onCancel={workspace.closeRestart}
        />
      )}
    </>
  );
};

export { FreeEditorWorkspace, type EditorClassNames };
