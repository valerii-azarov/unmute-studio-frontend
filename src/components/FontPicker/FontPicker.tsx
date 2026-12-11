import { useId, useState } from 'react';
import { ui } from '../../content/ui';
import { fontCatalog } from '../../design/fontCatalog';
import type { FontToken } from '../../design/types';
import { useFontChoice } from '../../hooks/useFontChoice';
import { ProMark } from '../ProMark/ProMark';
import styles from './FontPicker.module.scss';

const TEXTS = ui.freeMode.fontPicker;

type FontPickerProps = {
  label: string;
  value: FontToken;
  onChange: (font: FontToken) => void;
};

const FontPicker = ({ label, value, onChange }: FontPickerProps) => {
  const listId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const { loadingFont, getLockedPlan, choose } = useFontChoice((font) => {
    onChange(font);
    setIsOpen(false);
  });
  const currentStyle = { fontFamily: fontCatalog.FONTS[value].family };

  const groups = fontCatalog.FONT_GROUPS.map((group) => ({
    group,
    title: TEXTS.groups[group],
    options: fontCatalog.getGroupFonts(group).map((font) => ({
      font,
      label: ui.freeMode.fonts[font],
      plan: getLockedPlan(font),
      isActive: font === value,
      isLoading: font === loadingFont,
      style: { fontFamily: fontCatalog.FONTS[font].family },
    })),
  }));

  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <button
        type="button"
        className={styles.current}
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className={styles.currentName} style={currentStyle}>
          {ui.freeMode.fonts[value]}
        </span>
        <span className={styles.chevron} data-open={isOpen} aria-hidden="true" />
      </button>
      {isOpen && (
        <div id={listId} className={styles.list}>
          {groups.map(({ group, title, options }) => (
            <div key={group} className={styles.group} role="radiogroup" aria-label={title}>
              <span className={styles.groupTitle}>{title}</span>
              {options.map((option) => (
                <button
                  key={option.font}
                  type="button"
                  role="radio"
                  aria-checked={option.isActive}
                  className={option.isActive ? styles.optionActive : styles.option}
                  data-locked={option.plan !== null}
                  data-loading={option.isLoading}
                  onClick={() => void choose(option.font)}
                >
                  <span className={styles.optionName} style={option.style}>
                    {option.label}
                  </span>
                  {option.plan && <ProMark plan={option.plan} />}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export { FontPicker };
