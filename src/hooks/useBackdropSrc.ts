import { useEffect, useState } from 'react';
import { backdropUtils } from '../ai/backdropUtils';
import type { ImageElement, Palette } from '../design/types';
import { useLatestRef } from './useLatestRef';

type ComposedSrc = {
  key: string;
  url: string;
};

const useBackdropSrc = (element: ImageElement, palette: Palette) => {
  const input = backdropUtils.getInput(element, palette);
  const inputRef = useLatestRef(input);
  const key = input ? backdropUtils.getKey(input) : null;
  const [composed, setComposed] = useState<ComposedSrc | null>(null);

  useEffect(() => {
    const current = inputRef.current;
    if (!key || !current) return;

    let isActive = true;
    backdropUtils
      .compose(current)
      .then((url) => {
        if (isActive) setComposed({ key, url });
      })
      .catch((error: unknown) => console.error(error));
    return () => {
      isActive = false;
    };
  }, [key, inputRef]);

  if (!key) return element.src;
  return composed?.url ?? element.src;
};

export { useBackdropSrc };
