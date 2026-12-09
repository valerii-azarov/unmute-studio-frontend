import { useEffect } from 'react';
import { screens } from '../routes/screens';
import { prefetchUtils } from '../utils/prefetchUtils';

const usePreloadEditor = () => {
  useEffect(() => {
    const promise = screens.DesignEditor.preload().catch((error: unknown) => console.error(error));
    prefetchUtils.remember(prefetchUtils.editorKey(), promise);
  }, []);
};

export { usePreloadEditor };
