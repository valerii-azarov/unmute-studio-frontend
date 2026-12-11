import { useEffect, useState } from 'react';
import type { FontToken } from '../design/types';
import { fontCatalog } from '../design/fontCatalog';
import { fontUtils } from '../utils/fontUtils';

const useFontsReady = (fonts: FontToken[]) => {
  const [readyKey, setReadyKey] = useState<string | null>(null);
  const key = fonts.join(',');

  useEffect(() => {
    let isActive = true;
    fontUtils.loadFonts(key.split(',').filter((font): font is FontToken => fontCatalog.isFont(font))).finally(() => {
      if (isActive) setReadyKey(key);
    });

    return () => {
      isActive = false;
    };
  }, [key]);

  return readyKey === key;
};

export { useFontsReady };
