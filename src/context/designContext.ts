import { createContext } from 'react';
import type { Theme } from '../content/types';
import type { ColorSwap } from '../design/colorUtils';
import type {
  BackgroundGradient,
  BackgroundPattern,
  ColorToken,
  DesignDocument,
  DesignElement,
  ElementPatch,
  ElementUpdate,
} from '../design/types';
import type { PaletteId } from '../design/palettePresets';

type UpdateOptions = {
  coalesceKey?: string;
};

type ReplaceOptions = UpdateOptions & {
  selectedIds?: string[];
};

type AddOptions = {
  index?: number;
};

type DesignContextValue = {
  document: DesignDocument;
  selectedIds: string[];
  selection: DesignElement[];
  selectedId: string | null;
  selected: DesignElement | null;
  selectionKey: string | null;
  requestProperties: () => void;
  editingId: string | null;
  framingId: string | null;
  select: (id: string | null) => void;
  selectOnly: (id: string) => void;
  selectIds: (ids: string[]) => void;
  toggleSelect: (id: string) => void;
  setEditingId: (id: string | null) => void;
  setFramingId: (id: string | null) => void;
  load: (document: DesignDocument) => void;
  addElement: (element: DesignElement, options?: AddOptions) => void;
  addElements: (elements: DesignElement[]) => void;
  removeElements: (ids: string[]) => void;
  duplicateElements: (ids: string[]) => void;
  moveElement: (id: string, toIndex: number) => void;
  updateElement: (id: string, patch: ElementPatch, options?: UpdateOptions) => void;
  updateElements: (updates: ElementUpdate[], options?: UpdateOptions) => void;
  replaceElements: (elements: DesignElement[], options?: ReplaceOptions) => void;
  groupElements: (ids: string[]) => void;
  ungroupElements: (ids: string[]) => void;
  setPalette: (theme: Theme, paletteId: PaletteId | null) => void;
  setBackground: (background: ColorToken) => void;
  setBackgroundPattern: (pattern: BackgroundPattern | null, options?: UpdateOptions) => void;
  setBackgroundGradient: (gradient: BackgroundGradient | null, options?: UpdateOptions) => void;
  replaceColor: (colors: ColorSwap) => void;
  pageIndex: number;
  pageCount: number;
  pageOffset: number;
  setPageIndex: (index: number) => void;
  addPage: () => void;
  duplicatePage: () => void;
  removePage: () => void;
  movePage: (toIndex: number) => void;
  loadId: number;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  endCoalesce: () => void;
};

const DesignContext = createContext<DesignContextValue | null>(null);

export { DesignContext, type DesignContextValue, type ReplaceOptions, type UpdateOptions };
