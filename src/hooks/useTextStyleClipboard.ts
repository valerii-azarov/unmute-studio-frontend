import { useSyncExternalStore } from 'react';
import { textStyles } from '../design/textStyles';
import type { DesignElement } from '../design/types';
import { clipboardUtils } from '../utils/clipboardUtils';
import { useDesign } from './useDesign';

const useTextStyleClipboard = () => {
  const { updateElements } = useDesign();
  const copiedStyle = useSyncExternalStore(clipboardUtils.subscribe, clipboardUtils.getTextStyle);

  const copyStyle = (elements: DesignElement[]) => {
    const source = elements.find((element) => element.type === 'text');
    if (source?.type === 'text') clipboardUtils.copyTextStyle(textStyles.copyStyle(source));
  };

  const pasteStyle = (elements: DesignElement[]) => {
    if (!copiedStyle) return;

    const texts = elements.filter((element) => element.type === 'text' && !element.locked);
    updateElements(texts.map((element) => ({ id: element.id, patch: copiedStyle })));
  };

  return { hasCopiedStyle: copiedStyle !== null, copyStyle, pasteStyle };
};

export { useTextStyleClipboard };
