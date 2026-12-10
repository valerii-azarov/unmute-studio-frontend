import type Konva from 'konva';
import { useCallback, useRef, useState } from 'react';
import { FORMATS } from '../content/formats';
import type { DesignSession, SaveStatus } from '../design/types';
import type { PhotoEdits } from '../photo/photoTypes';
import { stageExportUtils } from '../utils/stageExportUtils';
import { useAutosave } from './useAutosave';
import { useDeleteShortcut } from './useDeleteShortcut';
import { useDesign } from './useDesign';
import { useDownload } from './useDownload';
import { useEditorHost } from './useEditorHost';
import { useHistoryShortcuts } from './useHistoryShortcuts';
import { useMobileSheet } from './useMobileSheet';
import { useTemplateActions } from './useTemplateActions';

type FreeEditorWorkspaceOptions = {
  initialSession: DesignSession;
  onSaveStatusChange: (status: SaveStatus | null) => void;
  onLeaveReady: (leave: (() => Promise<void>) | null) => void;
};

const useFreeEditorWorkspace = ({ initialSession, onSaveStatusChange, onLeaveReady }: FreeEditorWorkspaceOptions) => {
  const { document, selected, selectedId, editingId, loadId, load, select, removeElement, undo, redo } = useDesign();
  const { setEditingId, updateElement } = useDesign();
  const sessionRef = useRef(initialSession);
  const stageRef = useRef<Konva.Stage>(null);
  const [isRestartOpen, setIsRestartOpen] = useState(false);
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

  const removeSelected = useCallback(() => {
    if (selectedId) removeElement(selectedId);
  }, [selectedId, removeElement]);

  useDeleteShortcut(hasSelection && !editingId, removeSelected);
  useHistoryShortcuts({ isEnabled: !editingId && !isRestartOpen, onUndo: undo, onRedo: redo });

  const download = () => {
    const stage = stageRef.current;
    if (!stage) return;

    select(null);
    exporter.download((options) => stageExportUtils.exportStagePng(stage, options));
  };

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
    sheet,
    exporter,
    isRestartOpen,
    download,
    editedPhoto,
    finishPhotoEditing,
    cancelPhotoEditing,
    openRestart,
    closeRestart,
    confirmRestart,
  };
};

export { useFreeEditorWorkspace };
