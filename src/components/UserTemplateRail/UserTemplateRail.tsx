import { FORMATS } from '../../content/formats';
import { ui } from '../../content/ui';
import type { UserTemplate } from '../../design/types';
import styles from './UserTemplateRail.module.scss';

type UserTemplateRailProps = {
  templates: UserTemplate[];
  busyId: string | null;
  onUse: (template: UserTemplate) => void;
  onRemove: (template: UserTemplate) => void;
};

const UserTemplateRail = ({ templates, busyId, onUse, onRemove }: UserTemplateRailProps) => {
  const texts = ui.home.userTemplates;

  return (
    <ul className={styles.rail}>
      {templates.map((template) => {
        const isBusy = template.id === busyId;
        return (
          <li key={template.id} className={styles.item} data-busy={isBusy}>
            <button
              type="button"
              className={styles.tile}
              aria-label={`${texts.use}: ${template.title}`}
              disabled={isBusy}
              onClick={() => onUse(template)}
            >
              <span className={styles.frame} data-format={template.format}>
                {template.preview && <img className={styles.preview} src={template.preview} alt="" />}
              </span>
              <span className={styles.title}>{template.title}</span>
              <span className={styles.meta}>{FORMATS[template.format].label}</span>
            </button>
            <button
              type="button"
              className={styles.remove}
              aria-label={`${texts.remove}: ${template.title}`}
              title={texts.remove}
              onClick={() => onRemove(template)}
            >
              <svg className={styles.removeIcon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" />
              </svg>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

export { UserTemplateRail };
