import type Konva from 'konva';
import { useCallback, useRef, useState } from 'react';
import type { DesignSession, SaveStatus } from '../design/types';
import type { PhotoEdits } from '../photo/photoTypes';
import { stageExportUtils, type ExportKind } from '../utils/stageExportUtils';
import { useAutosave } from './useAutosave';
import { useDesign } from './useDesign';
import { useDownload } from './useDownload';
import { useEditorHost } from './useEditorHost';
import { useHistoryShortcuts } from './useHistoryShortcuts';
import { usePagePreview } from './usePagePreview';
import { usePlanAccess } from './usePlanAccess';
import { useSaveTemplate } from './useSaveTemplate';
import { useSelectionShortcuts } from './useSelectionShortcuts';
import { useEditorPanel } from './useEditorPanel';
import { useTemplateActions } from './useTemplateActions';

type FreeEditorWorkspaceOptions = {
  initialSession: DesignSession;
  onSaveStatusChange: (status: SaveStatus | null) => void;
  onLeaveReady: (leave: (() => Promise<void>) | null) => void;
};

const useFreeEditorWorkspace = ({ initialSession, onSaveStatusChange, onLeaveReady }: FreeEditorWorkspaceOptions) => {
  const { document, selected, selectionKey, editingId, loadId, load, select, undo, redo } = useDesign();
  const { setEditingId, updateElement, pageIndex, pageCount } = useDesign();
  const sessionRef = useRef(initialSession);
  const stageRef = useRef<Konva.Stage>(null);
  const [isRestartOpen, setIsRestartOpen] = useState(false);
  const [exportKind, setExportKind] = useState<ExportKind>('png');

  const getPreview = usePagePreview(stageRef, document);
  const access = usePlanAccess();

  const autosave = useAutosave({ document, loadId, sessionRef, getPreview, cloudAccess: access.cloudAccess });
  const actions = useTemplateActions({ document, sessionRef, load, flush: autosave.flush });
  const panel = useEditorPanel(selectionKey);
  const exporter = useDownload(document);
  const template = useSaveTemplate({ getPreview, getTitle: () => sessionRef.current.title });
  useEditorHost({ status: autosave.status, leave: autosave.flushBeforeLeave, onSaveStatusChange, onLeaveReady });

  useSelectionShortcuts(!editingId && !isRestartOpen);
  useHistoryShortcuts({ isEnabled: !editingId && !isRestartOpen, onUndo: undo, onRedo: redo });

  const exportPages = (indexes: number[], kind: ExportKind) => {
    const stage = stageRef.current;
    if (!stage) return;

    select(null);
    const pages = { indexes, isNumbered: pageCount > 1, kind };
    exporter.download((options) => stageExportUtils.exportPages(stage, options, pages));
  };

  const download = (kind: ExportKind) => {
    setExportKind(kind);
    exportPages(
      Array.from({ length: pageCount }, (_, index) => index),
      kind,
    );
  };

  const downloadPage = () => exportPages([pageIndex], exportKind);

  const editedPhoto = selected?.type === 'image' && editingId === selected.id ? selected : null;

  const finishPhotoEditing = (edits: PhotoEdits | undefined) => {
    if (editedPhoto && edits !== editedPhoto.edits) updateElement(editedPhoto.id, { edits });
    setEditingId(null);
  };

  const cancelPhotoEditing = useCallback(() => setEditingId(null), [setEditingId]);

  const openRestart = useCallback(() => setIsRestartOpen(true), []);

  const closeRestart = useCallback(() => setIsRestartOpen(false), []);

  const confirmRestart = () => {
    setIsRestartOpen(false);
    return actions.restart();
  };

  return {
    stageRef,
    autosave,
    actions,
    panel,
    exporter,
    template,
    isRestartOpen,
    download,
    downloadPage,
    editedPhoto,
    finishPhotoEditing,
    cancelPhotoEditing,
    openRestart,
    closeRestart,
    confirmRestart,
  };
};

export { useFreeEditorWorkspace };
