import type { ReactNode } from 'react';
import { TEMPLATES } from '../../content/templates';
import type { TemplateId } from '../../content/types';
import { ui } from '../../content/ui';
import { designCardUtils } from '../DesignCard/utils/designCardUtils';
import styles from './TemplateRail.module.scss';

type TemplateRailProps = {
  onSelect: (template: TemplateId, origin: HTMLElement | null) => void;
};

const COVER_ART = (
  <>
    <span className={styles.coverNumber}>01</span>
    <span className={styles.coverLine} />
    <span className={styles.coverLineShort} />
    <span className={styles.coverMute} />
  </>
);

const QUOTE_ART = (
  <>
    <span className={styles.quoteMark}>“</span>
    <span className={styles.quoteLine} />
    <span className={styles.quotePlate} />
    <span className={styles.quoteSignature}>{ui.home.artSignature}</span>
  </>
);

const EVENT_ART = (
  <>
    <span className={styles.eventRow} />
    <span className={styles.eventRow} />
    <span className={styles.eventRowShort} />
    <span className={styles.eventPlate}>
      <span className={styles.eventArrow} />
    </span>
  </>
);

const ART: Record<TemplateId, { theme: 'dark' | 'light'; content: ReactNode }> = {
  cover: { theme: 'dark', content: COVER_ART },
  quote: { theme: 'light', content: QUOTE_ART },
  event: { theme: 'dark', content: EVENT_ART },
};

const TemplateRail = ({ onSelect }: TemplateRailProps) => {
  return (
    <ul className={styles.rail}>
      {TEMPLATES.map((template) => {
        const name = ui.freeMode.templates[template.id];
        const art = ART[template.id];
        return (
          <li key={template.id} className={styles.item}>
            <button
              type="button"
              className={styles.tile}
              aria-label={`${ui.home.createFrom}: ${name}`}
              onClick={(event) =>
                onSelect(template.id, event.currentTarget.querySelector<HTMLElement>('[data-template]'))
              }
            >
              <span className={styles.art} data-theme={art.theme} data-template={template.id} aria-hidden="true">
                {art.content}
                <span className={styles.plus} />
              </span>
              <span className={styles.caption}>
                <span className={styles.number}>{designCardUtils.getTemplateNumber(template.id)}</span>
                <span className={styles.name}>{name}</span>
              </span>
              <span className={styles.description}>{template.description}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

export { TemplateRail };
