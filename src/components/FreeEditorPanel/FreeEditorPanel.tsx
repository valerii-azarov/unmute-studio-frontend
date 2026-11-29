import { FORMATS } from '../../content/formats';
import type { Format, Theme } from '../../content/types';
import { ui } from '../../content/ui';
import { Segmented } from '../Segmented/Segmented';
import styles from './FreeEditorPanel.module.scss';

const FORMAT_OPTIONS = Object.values(FORMATS).map((format) => ({ value: format.id, label: format.label }));

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'dark', label: ui.themes.dark },
  { value: 'light', label: ui.themes.light },
];

type FreeEditorPanelProps = {
  format: Format;
  theme: Theme;
  onFormatChange: (format: Format) => void;
  onThemeChange: (theme: Theme) => void;
  onReset: () => void;
};

const FreeEditorPanel = ({ format, theme, onFormatChange, onThemeChange, onReset }: FreeEditorPanelProps) => {
  return (
    <div className={styles.panel}>
      <div className={styles.row}>
        <Segmented label={ui.editor.format} value={format} options={FORMAT_OPTIONS} onChange={onFormatChange} />
        <Segmented label={ui.editor.theme} value={theme} options={THEME_OPTIONS} onChange={onThemeChange} />
      </div>
      <section className={styles.group}>
        <div className={styles.groupHead}>
          <h2 className={styles.groupTitle}>{ui.freeMode.title}</h2>
          <button type="button" className={styles.link} onClick={onReset}>
            {ui.freeMode.reset}
          </button>
        </div>
        <p className={styles.hint}>{ui.freeMode.hint}</p>
      </section>
    </div>
  );
};

export { FreeEditorPanel };
