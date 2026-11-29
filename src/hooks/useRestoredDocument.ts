import { useEffect, useState } from 'react';
import type { Format, TemplateId } from '../content/types';
import type { DesignDocument } from '../design/types';
import { designStorageUtils } from '../utils/designStorageUtils';

type RestoredState = {
  isReady: boolean;
  document: DesignDocument | null;
};

const useRestoredDocument = (template: TemplateId, format: Format) => {
  const [state, setState] = useState<RestoredState>({ isReady: false, document: null });

  useEffect(() => {
    let isActive = true;
    designStorageUtils.loadDocument(template, format).then((document) => {
      if (isActive) setState({ isReady: true, document });
    });
    return () => {
      isActive = false;
    };
  }, [template, format]);

  return state;
};

export { useRestoredDocument };
