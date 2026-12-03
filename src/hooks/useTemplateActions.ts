import type { RefObject } from 'react';
import type { Format } from '../content/types';
import {
  buildTemplateDocument,
  getDefaultValues,
  getDocumentPhoto,
  getTemplateValues,
  rebuildTemplateDocument,
} from '../design/templates/templateBuilders';
import type { DesignDocument, DesignSession } from '../design/types';

type TemplateActionsOptions = {
  document: DesignDocument;
  sessionRef: RefObject<DesignSession>;
  load: (document: DesignDocument) => void;
  flush: () => Promise<void>;
};

const useTemplateActions = ({ document, sessionRef, load, flush }: TemplateActionsOptions) => {
  const defaults = getDefaultValues(document.template);

  const loadAndSave = (next: DesignDocument) => {
    sessionRef.current.pendingSync = true;
    load(next);
  };

  const rebuild = (format: Format, mode: 'reformat' | 'reset') => {
    const values = mode === 'reset' ? getTemplateValues(document, defaults) : defaults;
    loadAndSave(
      rebuildTemplateDocument({ current: document, values, photo: getDocumentPhoto(document), format, mode }),
    );
  };

  const changeFormat = (format: Format) => {
    if (format !== document.format) rebuild(format, 'reformat');
  };

  const reset = () => rebuild(document.format, 'reset');

  const restart = async () => {
    await flush();
    const { template, format, theme } = document;
    loadAndSave(buildTemplateDocument(template, { values: defaults, photo: null, format, theme }));
  };

  return { changeFormat, reset, restart };
};

export { useTemplateActions };
