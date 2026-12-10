import { useState } from 'react';
import type { ImageElement } from '../design/types';
import { photoEditUtils } from '../photo/photoEditUtils';
import { photoStyleUtils } from '../photo/photoStyleUtils';
import type { PhotoStyle } from '../photo/photoTypes';
import { useDesign } from './useDesign';

const usePhotoStyleActions = (element: ImageElement) => {
  const { document, updateElement, endCoalesce } = useDesign();
  const [copied, setCopied] = useState(() => photoStyleUtils.readCopied());
  const edits = photoEditUtils.normalize(element.edits);
  const style = photoEditUtils.getStyle(edits);
  const hasStyle = photoEditUtils.hasColorWork(edits);
  const otherPhotos = document.elements.filter(
    (item): item is ImageElement => item.type === 'image' && item.id !== element.id,
  );

  const applyTo = (target: ImageElement, nextStyle: PhotoStyle, coalesceKey?: string) => {
    const next = photoEditUtils.withStyle(photoEditUtils.normalize(target.edits), nextStyle);
    updateElement(target.id, { edits: photoEditUtils.isDefault(next) ? undefined : next }, { coalesceKey });
  };

  const copy = () => {
    photoStyleUtils.writeCopied(style);
    setCopied(style);
  };

  const paste = () => {
    if (copied) applyTo(element, copied);
  };

  const applyToAll = () => {
    const coalesceKey = `photo-style-${Date.now()}`;
    otherPhotos.forEach((photo) => applyTo(photo, style, coalesceKey));
    endCoalesce();
  };

  return {
    canCopy: hasStyle,
    canPaste: copied !== null,
    canApplyToAll: otherPhotos.length > 0,
    copy,
    paste,
    applyToAll,
  };
};

export { usePhotoStyleActions };
