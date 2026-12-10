import type Konva from 'konva';
import { useCallback, useRef, useState } from 'react';
import { FORMATS } from '../content/formats';
import type { DesignSession, SaveStatus } from '../design/types';
import type { PhotoEdits } from '../photo/photoTypes';
import { stageExportUtils } from '../utils/stageExportUtils';
import { useAutosave } from './useAutosave';
import { useDesign } from './useDesign';
import { useDownload } from './useDownload';
import { useEditorHost } from './useEditorHost';
import { useHistoryShortcuts } from './useHistoryShortcuts';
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

  const getPreview = () => {
    const stage = stageRef.current;
    return stage ? stageExportUtils.renderPreview(stage, FORMATS[document.format]) : null;
  };

  const autosave = useAutosave({ document, loadId, sessionRef, getPreview });
  const actions = useTemplateActions({ document, sessionRef, load, flush: autosave.flush });
  const panel = useEditorPanel(selectionKey);
  const exporter = useDownload(document);
  useEditorHost({ status: autosave.status, leave: autosave.flushBeforeLeave, onSaveStatusChange, onLeaveReady });

  useSelectionShortcuts(!editingId && !isRestartOpen);
  useHistoryShortcuts({ isEnabled: !editingId && !isRestartOpen, onUndo: undo, onRedo: redo });

  const exportPages = (indexes: number[]) => {
    const stage = stageRef.current;
    if (!stage) return;

    select(null);
    const pages = { indexes, isNumbered: pageCount > 1 };
    exporter.download((options) => stageExportUtils.exportPages(stage, options, pages));
  };

  const download = () => exportPages(Array.from({ length: pageCount }, (_, index) => index));

  const downloadPage = () => exportPages([pageIndex]);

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
