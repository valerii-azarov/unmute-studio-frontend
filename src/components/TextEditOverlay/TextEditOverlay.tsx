import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { designTokens } from '../../design/designTokens';
import type { Palette, TextElement } from '../../design/types';
import styles from './TextEditOverlay.module.scss';

const MARKER_INDENT_PX = 28;
const MARKER_FONT_SIZE_PX = 22;
const MARKER_INDENT_EM = MARKER_INDENT_PX / MARKER_FONT_SIZE_PX;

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

  const handleFinish = () => {
    if (isDoneRef.current) return;
    isDoneRef.current = true;
    onCommit(draft);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Escape' || (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing)) {
      event.preventDefault();
      handleFinish();
    }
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
        style={{
          left: element.x,
          top: element.y,
          width: element.width,
          transform: `rotate(${element.rotation}deg)`,
          fontFamily: designTokens.FONT_FAMILIES[element.font],
          fontWeight: element.fontWeight,
          fontSize: element.fontSize,
          lineHeight: element.lineHeight,
          letterSpacing: `${element.letterSpacing}em`,
          textTransform: element.uppercase ? 'uppercase' : 'none',
          textAlign: element.align,
          textIndent: element.marker ? `${MARKER_INDENT_EM}em` : 0,
          color: palette[element.color],
          opacity: element.opacity,
          caretColor: palette.lime,
        }}
      />
    </div>
  );
};

export { TextEditOverlay };
