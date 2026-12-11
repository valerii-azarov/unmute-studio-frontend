import { useState } from 'react';
import { backgroundRemovalUtils } from '../ai/backgroundRemovalUtils';
import type { ElementPatch, ImageElement } from '../design/types';
import { photoRefUtils } from '../designs/photoRefUtils';

type RemovalStatus = 'idle' | 'loadingModel' | 'working' | 'noPerson' | 'failed';

type BackgroundRemovalInput = {
  element: ImageElement;
  onChange: (patch: ElementPatch) => void;
};

const useBackgroundRemoval = ({ element, onChange }: BackgroundRemovalInput) => {
  const [status, setStatus] = useState<RemovalStatus>('idle');
  const isBusy = status === 'loadingModel' || status === 'working';
  const canRestore = Boolean(element.originalSrc) && !photoRefUtils.isPhotoRef(element.originalSrc ?? '');

  const remove = async () => {
    if (isBusy) return;

    setStatus(backgroundRemovalUtils.hasModel() ? 'working' : 'loadingModel');
    try {
      const cutout = await backgroundRemovalUtils.removeBackground(element.src);
      onChange({ src: cutout, originalSrc: element.originalSrc ?? element.src });
      setStatus('idle');
    } catch (error) {
      console.error(error);
      setStatus(backgroundRemovalUtils.isNoPerson(error) ? 'noPerson' : 'failed');
    }
  };

  const restore = () => {
    if (!element.originalSrc) return;

    onChange({ src: element.originalSrc, originalSrc: undefined });
    setStatus('idle');
  };

  return { status, isBusy, canRestore, remove, restore };
};

export type { RemovalStatus };
export { useBackgroundRemoval };
