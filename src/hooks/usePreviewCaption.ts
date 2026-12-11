import { useState } from 'react';
import { storageUtils } from '../utils/storageUtils';

const CAPTION_KEY = 'unmute-studio:preview-caption:';
const CAPTION_MAX_LENGTH = 2200;

const usePreviewCaption = (designId: string) => {
  const key = `${CAPTION_KEY}${designId}`;
  const [caption, setCaption] = useState(() => storageUtils.readItem(localStorage, key) ?? '');

  const changeCaption = (value: string) => {
    const next = value.slice(0, CAPTION_MAX_LENGTH);
    if (next) storageUtils.writeItem(localStorage, key, next);
    else storageUtils.removeItem(localStorage, key);
    setCaption(next);
  };

  return { caption, changeCaption, maxLength: CAPTION_MAX_LENGTH };
};

export { usePreviewCaption };
