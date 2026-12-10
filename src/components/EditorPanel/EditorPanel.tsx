import { CLASSIC_FORMAT_OPTIONS, THEME_OPTIONS } from '../../content/options';
import { TEMPLATES } from '../../content/templates';
import type { Format, Photo, TemplateContent, TemplateId, Theme, Values } from '../../content/types';
import { ui } from '../../content/ui';
import { PhotoField } from '../PhotoField/PhotoField';
import { Segmented } from '../Segmented/Segmented';
import { Select } from '../Select/Select';
import { TextField } from '../TextField/TextField';
import styles from './EditorPanel.module.scss';

const TEMPLATE_OPTIONS = TEMPLATES.map((template) => ({
  value: template.id,
  label: template.name,
  description: template.description,
}));

type EditorPanelProps = {
  template: TemplateContent;
  format: Format;
  theme: Theme;
  values: Values;
  photo: Photo | null;
  onTemplateChange: (id: TemplateId) => void;
  onFormatChange: (format: Format) => void;
  onThemeChange: (theme: Theme) => void;
  onValueChange: (key: string, value: string) => void;
  onReset: () => void;
  onPhotoChange: (photo: Photo | null) => void;
};

const EditorPanel = ({
  template,
  format,
  theme,
  values,
  photo,
  onTemplateChange,
  onFormatChange,
  onThemeChange,
  onValueChange,
  onReset,
  onPhotoChange,
}: EditorPanelProps) => {
  return (
    <div className={styles.panel}>
      <section className={styles.group}>
        <Select label={ui.editor.template} value={template.id} options={TEMPLATE_OPTIONS} onChange={onTemplateChange} />
        <div className={styles.row}>
          <Segmented
            label={ui.editor.format}
            value={format}
            options={CLASSIC_FORMAT_OPTIONS}
            onChange={onFormatChange}
          />
          <Segmented label={ui.editor.theme} value={theme} options={THEME_OPTIONS} onChange={onThemeChange} />
        </div>
      </section>

      <section className={styles.group}>
        <div className={styles.groupHead}>
          <h2 className={styles.groupTitle}>{ui.editor.texts}</h2>
          <button type="button" className={styles.link} onClick={onReset}>
            {ui.editor.reset}
          </button>
        </div>
        {template.fields.map((field) => {
          return (
            <TextField
              key={field.key}
              field={field}
              value={values[field.key] ?? ''}
              onChange={(value) => onValueChange(field.key, value)}
            />
          );
        })}
      </section>

      {template.hasPhoto && (
        <section className={styles.group}>
          <PhotoField photo={photo} onChange={onPhotoChange} />
        </section>
      )}
    </div>
  );
};

export { EditorPanel };
