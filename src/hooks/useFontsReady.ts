import { useEffect, useState } from 'react';
import { fontUtils } from '../utils/fontUtils';

const useFontsReady = () => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isActive = true;
    fontUtils.loadFonts().finally(() => {
      if (isActive) setIsReady(true);
    });

    return () => {
      isActive = false;
    };
  }, []);

  return isReady;
};

export { useFontsReady };
