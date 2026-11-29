import { createContext } from 'react';
import type { Theme } from '../content/types';
import type { DesignDocument, DesignElement, ElementPatch } from '../design/types';

type UpdateOptions = {
  coalesceKey?: string;
};

type AddOptions = {
  index?: number;
};

type DesignContextValue = {
  document: DesignDocument;
  selectedId: string | null;
  selected: DesignElement | null;
  editingId: string | null;
  select: (id: string | null) => void;
  setEditingId: (id: string | null) => void;
  load: (document: DesignDocument) => void;
  addElement: (element: DesignElement, options?: AddOptions) => void;
  removeElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  moveElement: (id: string, toIndex: number) => void;
  updateElement: (id: string, patch: ElementPatch, options?: UpdateOptions) => void;
  setTheme: (theme: Theme) => void;
  loadId: number;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  endCoalesce: () => void;
};

const DesignContext = createContext<DesignContextValue | null>(null);

export { DesignContext, type DesignContextValue, type UpdateOptions };
