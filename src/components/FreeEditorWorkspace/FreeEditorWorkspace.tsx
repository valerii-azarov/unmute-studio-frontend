import { ui } from '../../content/ui';
import type { DesignSession, SaveStatus } from '../../design/types';
import { useFreeEditorWorkspace } from '../../hooks/useFreeEditorWorkspace';
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog';
import { DesignStage } from '../DesignStage/DesignStage';
import { EditorActions } from '../EditorActions/EditorActions';
import { EditorTabs } from '../EditorTabs/EditorTabs';
import { ExportDialog } from '../ExportDialog/ExportDialog';
import { FreeEditorPanel } from '../FreeEditorPanel/FreeEditorPanel';
import { HudFrame } from '../HudFrame/HudFrame';
import { PhotoEditor } from '../PhotoEditor/PhotoEditor';
import { RenameDialog } from '../RenameDialog/RenameDialog';
import { SelectionPanel } from '../SelectionPanel/SelectionPanel';
import styles from './FreeEditorWorkspace.module.scss';

type EditorClassNames = {
  stage: string;
  rail: string;
  panel: string;
  properties: string;
  actions: string;
};

type FreeEditorWorkspaceProps = {
  initialSession: DesignSession;
  classNames: EditorClassNames;
  onSaveStatusChange: (status: SaveStatus | null) => void;
  onLeaveReady: (leave: (() => Promise<void>) | null) => void;
};

const FreeEditorWorkspace = ({ classNames, ...options }: FreeEditorWorkspaceProps) => {
  const workspace = useFreeEditorWorkspace(options);
  const { autosave, actions, panel, exporter, template } = workspace;
  const templateTexts = ui.freeMode.userTemplate;
  const templateNotice = template.isSaved ? templateTexts.saved : null;
  const storageTexts = ui.freeMode.storage;
  const cloudError = autosave.status === 'error' ? storageTexts.cloudError : null;
  const saveError = autosave.hasLocalError ? storageTexts.saveError : cloudError;

  return (
    <>
      <section className={classNames.stage} aria-label={ui.previewLabel}>
        <HudFrame className={styles.stageFrame} />
        <DesignStage stageRef={workspace.stageRef} onDownloadPage={workspace.openPageExport} />
        {saveError && (
          <p className={styles.saveError} role="status">
            {saveError}
          </p>
        )}
      </section>

      <div className={classNames.rail}>
        <EditorTabs activeTab={panel.activeTab} onSelect={panel.openTab} />
      </div>

      <aside className={classNames.panel} hidden={!panel.isOpen}>
        <FreeEditorPanel
          stageRef={workspace.stageRef}
          designId={options.initialSession.designId}
          activeTab={panel.activeTab}
          isPropertiesOpen={panel.isPropertiesInPanel}
          onClose={panel.close}
          onOpenTab={panel.openTab}
          onFormatChange={actions.changeFormat}
          onReset={actions.reset}
          onRestart={workspace.openRestart}
          onSaveTemplate={template.openDialog}
          templateNotice={templateNotice}
        />
      </aside>

      {panel.isPropertiesAside && (
        <aside className={classNames.properties}>
          <SelectionPanel />
        </aside>
      )}

      <div className={classNames.actions}>
        <EditorActions
          hasError={exporter.hasError}
          isExporting={exporter.isExporting}
          onDownload={workspace.openExport}
        />
      </div>

      {workspace.editedPhoto && (
        <PhotoEditor
          key={workspace.editedPhoto.id}
          element={workspace.editedPhoto}
          onDone={workspace.finishPhotoEditing}
          onCancel={workspace.cancelPhotoEditing}
        />
      )}

      {workspace.exportPagesDraft && (
        <ExportDialog
          pageCount={workspace.pageCount}
          initialPages={workspace.exportPagesDraft}
          settings={workspace.exportSettings}
          size={workspace.exportSize}
          onExport={workspace.runExport}
          onClose={workspace.closeExport}
        />
      )}

      {template.isDialogOpen && (
        <RenameDialog
          title={template.initialTitle}
          texts={templateTexts.dialog}
          hint={templateTexts.dialogHint}
          error={template.error}
          isSaving={template.isSaving}
          onSave={template.save}
          onClose={template.closeDialog}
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
