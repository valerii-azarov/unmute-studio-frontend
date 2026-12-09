import { useEffect, useRef, useState } from 'react';
import { ui } from '../../content/ui';
import type { DesignSummary } from '../../design/types';
import { numberUtils } from '../../utils/numberUtils';
import { designCardUtils } from './utils/designCardUtils';
import styles from './DesignCard.module.scss';

type DesignCardProps = {
  design: DesignSummary;
  isBusy: boolean;
  enterIndex?: number;
  onOpen: (design: DesignSummary) => void;
  onRename: (design: DesignSummary) => void;
  onDuplicate: (design: DesignSummary) => void;
  onRemove: (design: DesignSummary) => void;
};

const DesignCard = ({ design, isBusy, enterIndex, onOpen, onRename, onDuplicate, onRemove }: DesignCardProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const isInside = event.target instanceof Node && menuRef.current?.contains(event.target);
      if (!isInside) setIsMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  const runAction = (action: (item: DesignSummary) => void) => {
    setIsMenuOpen(false);
    action(design);
  };

  return (
    <article
      className={styles.card}
      data-busy={isBusy}
      data-entering={enterIndex !== undefined}
      style={enterIndex === undefined ? undefined : { '--enter-index': enterIndex }}
    >
      <button
        type="button"
        className={styles.open}
        onClick={() => onOpen(design)}
        aria-label={`${ui.home.open}: ${design.title}`}
        disabled={isBusy}
      >
        <span className={styles.frame} data-format={design.format} data-theme={design.theme} data-vt-card={design.id}>
          {design.preview ? (
            <img className={styles.preview} src={design.preview} alt="" />
          ) : (
            <span className={styles.art} aria-hidden="true">
              <span className={styles.artNumber}>{numberUtils.getTemplateNumber(design.template)}</span>
              <span className={styles.artName}>{ui.freeMode.templates[design.template]}</span>
            </span>
          )}
        </span>
        {design.isLocalOnly && <span className={styles.local}>{ui.home.notSynced}</span>}
        <span className={styles.title}>{design.title}</span>
        <span className={styles.meta}>{designCardUtils.getMeta(design.format, design.updatedAt)}</span>
      </button>

      <div ref={menuRef} className={styles.menuWrap}>
        <button
          type="button"
          className={styles.menuButton}
          aria-label={ui.home.menu}
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          disabled={isBusy}
          onClick={() => setIsMenuOpen((current) => !current)}
        >
          <svg className={styles.menuIcon} viewBox="0 0 20 4" aria-hidden="true">
            <circle cx="2" cy="2" r="2" />
            <circle cx="10" cy="2" r="2" />
            <circle cx="18" cy="2" r="2" />
          </svg>
        </button>
        {isMenuOpen && (
          <div className={styles.menu} role="menu">
            <button type="button" role="menuitem" className={styles.menuItem} onClick={() => runAction(onRename)}>
              {ui.home.rename}
            </button>
            <button type="button" role="menuitem" className={styles.menuItem} onClick={() => runAction(onDuplicate)}>
              {ui.home.duplicate}
            </button>
            <button type="button" role="menuitem" className={styles.menuDanger} onClick={() => runAction(onRemove)}>
              {ui.home.remove}
            </button>
          </div>
        )}
      </div>
    </article>
  );
};

export { DesignCard };
