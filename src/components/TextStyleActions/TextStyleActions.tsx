import { useState } from 'react';
import { ui } from '../../content/ui';
import { textStyles } from '../../design/textStyles';
import type { ElementPatch, TextElement } from '../../design/types';
import { useTextStyleClipboard } from '../../hooks/useTextStyleClipboard';
import styles from './TextStyleActions.module.scss';

type TextStyleActionsProps = {
  element: TextElement;
  onChange: (patch: ElementPatch) => void;
};

const TextStyleActions = ({ element, onChange }: TextStyleActionsProps) => {
  const { hasCopiedStyle, copyStyle, pasteStyle } = useTextStyleClipboard();
  const [isCopied, setIsCopied] = useState(false);
  const texts = ui.freeMode.textMore;

  const handleCopy = () => {
    copyStyle([element]);
    setIsCopied(true);
  };

  return (
    <div className={styles.field}>
      <span className={styles.label}>{texts.styles}</span>
      <div className={styles.presets}>
        {textStyles.TEXT_PRESET_ORDER.map((preset) => (
          <button
            key={preset}
            type="button"
            className={styles[`preset_${preset}`]}
            onClick={() => onChange(textStyles.TEXT_PRESETS[preset])}
          >
            {texts.styleNames[preset]}
          </button>
        ))}
      </div>
      <div className={styles.clipboard}>
        <button type="button" className={styles.button} onClick={handleCopy}>
          {texts.copyStyle}
        </button>
        <button
          type="button"
          className={styles.button}
          disabled={!hasCopiedStyle}
          onClick={() => pasteStyle([element])}
        >
          {texts.pasteStyle}
        </button>
      </div>
      {isCopied && <p className={styles.hint}>{texts.styleCopied}</p>}
    </div>
  );
};

export { TextStyleActions };
