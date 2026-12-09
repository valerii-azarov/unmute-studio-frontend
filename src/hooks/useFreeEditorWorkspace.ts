import type Konva from 'konva';
import { useCallback, useRef, useState } from 'react';
import { FORMATS } from '../content/formats';
import type { DesignSession, SaveStatus } from '../design/types';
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
  const { document, selectedId, editingId, loadId, load, select, removeElement, undo, redo } = useDesign();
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
    openRestart,
    closeRestart,
    confirmRestart,
  };
};

export { useFreeEditorWorkspace };
