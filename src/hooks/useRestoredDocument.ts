import { useEffect, useState } from 'react';
import type { Format } from '../content/types';
import type { DesignDocument } from '../design/types';
import { designStorageUtils } from '../utils/designStorageUtils';

type RestoredState = {
  isReady: boolean;
  document: DesignDocument | null;
};

const useRestoredDocument = (format: Format) => {
  const [state, setState] = useState<RestoredState>({ isReady: false, document: null });

  useEffect(() => {
    let isActive = true;
    designStorageUtils.loadDocument(format).then((document) => {
      if (isActive) setState({ isReady: true, document });
    });
    return () => {
      isActive = false;
    };
  }, [format]);

  return state;
};

export { useRestoredDocument };
