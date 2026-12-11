import { useState } from 'react';
import { backgroundRemovalUtils } from '../ai/backgroundRemovalUtils';
import type { ElementPatch, ImageElement } from '../design/types';
import { photoRefUtils } from '../designs/photoRefUtils';
import { useRemovalUsage } from './useRemovalUsage';

type RemovalStatus = 'idle' | 'loadingModel' | 'working' | 'noPerson' | 'failed' | 'limitReached';

type BackgroundRemovalInput = {
  element: ImageElement;
  onChange: (patch: ElementPatch) => void;
};

const useBackgroundRemoval = ({ element, onChange }: BackgroundRemovalInput) => {
  const [status, setStatus] = useState<RemovalStatus>('idle');
  const usage = useRemovalUsage();
  const isBusy = status === 'loadingModel' || status === 'working';
  const canRestore = Boolean(element.originalSrc) && !photoRefUtils.isPhotoRef(element.originalSrc ?? '');

  const remove = async () => {
    if (isBusy) return;
    if (usage.isLimitReached) {
      setStatus('limitReached');
      return;
    }

    setStatus(backgroundRemovalUtils.hasModel() ? 'working' : 'loadingModel');
    try {
      const cutout = await backgroundRemovalUtils.removeBackground(element.src);
      onChange({ src: cutout, originalSrc: element.originalSrc ?? element.src });
      usage.addRemoval();
      setStatus('idle');
    } catch (error) {
      console.error(error);
      setStatus(backgroundRemovalUtils.isNoPerson(error) ? 'noPerson' : 'failed');
    }
  };

  const restore = () => {
    if (!element.originalSrc) return;

    onChange({ src: element.originalSrc, originalSrc: undefined, backdrop: undefined, isPersonInFront: undefined });
    setStatus('idle');
  };

  return { status, isBusy, canRestore, remaining: usage.remaining, limit: usage.limit, remove, restore };
};

export type { RemovalStatus };
export { useBackgroundRemoval };
