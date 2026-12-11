import { FORMAT_OPTIONS, THEME_OPTIONS } from '../../content/options';
import type { Format, Theme } from '../../content/types';
import { ui } from '../../content/ui';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { ProMark } from '../ProMark/ProMark';
import { Segmented } from '../Segmented/Segmented';
import styles from './DocumentProperties.module.scss';

type DocumentPropertiesProps = {
  format: Format;
  theme: Theme;
  onFormatChange: (format: Format) => void;
  onThemeChange: (theme: Theme) => void;
  onReset: () => void;
  onRestart: () => void;
  onSaveTemplate: () => void;
  templateNotice: string | null;
};

const DocumentProperties = ({
  format,
  theme,
  onFormatChange,
  onThemeChange,
  onReset,
  onRestart,
  onSaveTemplate,
  templateNotice,
}: DocumentPropertiesProps) => {
  const access = usePlanAccess();
  const canSaveTemplate = access.can('userTemplates');

  const handleSaveTemplate = () => {
    if (canSaveTemplate) onSaveTemplate();
    else access.requestUpgrade('userTemplates');
  };

  return (
    <section className={styles.group}>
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
      <button type="button" className={styles.saveTemplate} onClick={handleSaveTemplate}>
        {ui.freeMode.userTemplate.save}
        {!canSaveTemplate && <ProMark plan={access.getRequiredPlan('userTemplates')} />}
      </button>
      {templateNotice && (
        <p className={styles.notice} role="status">
          {templateNotice}
        </p>
      )}
      <button type="button" className={styles.restart} onClick={onRestart}>
        {ui.freeMode.storage.restartButton}
      </button>
    </section>
  );
};

export { DocumentProperties };
