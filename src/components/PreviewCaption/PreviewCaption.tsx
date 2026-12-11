import { useState } from 'react';
import { ui } from '../../content/ui';
import { previewUtils } from '../../utils/previewUtils';
import styles from './PreviewCaption.module.scss';

const TEXTS = ui.freeMode.previewPanel;

type PreviewCaptionProps = {
  account: string;
  caption: string;
};

const PreviewCaption = ({ account, caption }: PreviewCaptionProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const text = caption.trim() || TEXTS.caption;
  const isLong = previewUtils.isLongCaption(text);
  const isCollapsed = isLong && !isExpanded;
  const shown = isCollapsed ? previewUtils.getShortCaption(text) : text;
  const parts = previewUtils.splitCaption(shown);

  return (
    <p className={styles.caption}>
      <span className={styles.account}>{account}</span>{' '}
      {parts.map((part, index) => (
        <span key={index} className={part.isTag ? styles.tag : undefined}>
          {part.text}
        </span>
      ))}
      {isCollapsed && (
        <>
          {'… '}
          <button type="button" className={styles.more} onClick={() => setIsExpanded(true)}>
            {TEXTS.captionMore}
          </button>
        </>
      )}
    </p>
  );
};

export { PreviewCaption };
