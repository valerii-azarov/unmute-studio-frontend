import { createContext } from 'react';
import type { Theme } from '../content/types';
import type { DesignDocument, ElementPatch } from '../design/types';

type DesignContextValue = {
  document: DesignDocument;
  selectedId: string | null;
  select: (id: string | null) => void;
  load: (document: DesignDocument) => void;
  updateElement: (id: string, patch: ElementPatch) => void;
  setTheme: (theme: Theme) => void;
};

const DesignContext = createContext<DesignContextValue | null>(null);

export { DesignContext, type DesignContextValue };
