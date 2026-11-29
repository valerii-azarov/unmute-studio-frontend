import { FORMATS } from '../../content/formats';
import type { Format, TemplateId, Theme } from '../../content/types';
import { ui } from '../../content/ui';
import { Segmented } from '../Segmented/Segmented';
import styles from './DocumentProperties.module.scss';

const FORMAT_OPTIONS = Object.values(FORMATS).map((format) => ({ value: format.id, label: format.label }));

const TEMPLATE_OPTIONS = (Object.keys(ui.freeMode.templates) as TemplateId[]).map((template) => ({
  value: template,
  label: ui.freeMode.templates[template],
}));

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'dark', label: ui.themes.dark },
  { value: 'light', label: ui.themes.light },
];

type DocumentPropertiesProps = {
  template: TemplateId;
  format: Format;
  theme: Theme;
  onTemplateChange: (template: TemplateId) => void;
  onFormatChange: (format: Format) => void;
  onThemeChange: (theme: Theme) => void;
  onReset: () => void;
  onRestart: () => void;
};

const DocumentProperties = ({
  template,
  format,
  theme,
  onTemplateChange,
  onFormatChange,
  onThemeChange,
  onReset,
  onRestart,
}: DocumentPropertiesProps) => {
  return (
    <section className={styles.group}>
      <Segmented label={ui.editor.template} value={template} options={TEMPLATE_OPTIONS} onChange={onTemplateChange} />
      <div className={styles.row}>
        <Segmented label={ui.editor.format} value={format} options={FORMAT_OPTIONS} onChange={onFormatChange} />
        <Segmented label={ui.editor.theme} value={theme} options={THEME_OPTIONS} onChange={onThemeChange} />
      </div>
      <div className={styles.head}>
        <h2 className={styles.title}>{ui.freeMode.title}</h2>
        <button type="button" className={styles.link} onClick={onReset}>
          {ui.freeMode.reset}
        </button>
      </div>
      <p className={styles.hint}>{ui.freeMode.hint}</p>
      <button type="button" className={styles.restart} onClick={onRestart}>
        {ui.freeMode.storage.restartButton}
      </button>
    </section>
  );
};

export { DocumentProperties };
