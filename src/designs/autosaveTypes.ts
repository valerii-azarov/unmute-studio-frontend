import type { DesignDocument, DesignSession } from '../design/types';

type PendingSave = {
  session: DesignSession;
  document: DesignDocument;
};

export type { PendingSave };
