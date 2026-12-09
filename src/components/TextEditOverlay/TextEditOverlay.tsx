import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Palette, TextElement } from '../../design/types';
import { textEditOverlayUtils } from './utils/textEditOverlayUtils';
import styles from './TextEditOverlay.module.scss';

type TextEditOverlayProps = {
  element: TextElement;
  palette: Palette;
  width: number;
  height: number;
  scale: number;
  onCommit: (text: string) => void;
};

const TextEditOverlay = ({ element, palette, width, height, scale, onCommit }: TextEditOverlayProps) => {
  const [draft, setDraft] = useState(element.text);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isDoneRef = useRef(false);

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [draft, element.fontSize, element.width, element.font, element.fontWeight, element.lineHeight]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.focus({ preventScroll: true });
    textarea.select();
  }, []);

  const textareaStyle = textEditOverlayUtils.getTextareaStyle(element, palette);

  const handleFinish = () => {
    if (isDoneRef.current) return;
    isDoneRef.current = true;
    onCommit(draft);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!textEditOverlayUtils.isFinishKey(event)) return;
    event.preventDefault();
    handleFinish();
  };

  return (
    <div className={styles.layer} style={{ width, height, transform: `scale(${scale})` }}>
      <textarea
        ref={textareaRef}
        className={styles.textarea}
        value={draft}
        rows={1}
        spellCheck={false}
        aria-label={element.text}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleFinish}
        style={textareaStyle}
      />
    </div>
  );
};

export { TextEditOverlay };
