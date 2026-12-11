import { ui } from '../../content/ui';
import type { ElementPatch, ImageElement } from '../../design/types';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { ProMark } from '../ProMark/ProMark';
import styles from './PersonFrontToggle.module.scss';

type PersonFrontToggleProps = {
  element: ImageElement;
  onChange: (patch: ElementPatch) => void;
};

const PersonFrontToggle = ({ element, onChange }: PersonFrontToggleProps) => {
  const access = usePlanAccess();
  const canUse = access.can('personInFront');
  const isOn = Boolean(element.isPersonInFront);
  const texts = ui.ai.personFront;

  const handleClick = () => {
    if (!canUse && !isOn) return access.requestUpgrade('personInFront');

    onChange({ isPersonInFront: isOn ? undefined : true });
  };

  return (
    <div className={styles.field}>
      <button type="button" className={styles.toggle} aria-pressed={isOn} onClick={handleClick}>
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 8h10M3 13h7M3 18h9" />
          <circle cx="17" cy="8" r="2.5" />
          <path d="M12.5 20c.6-3.2 2.4-5 4.5-5s3.9 1.8 4.5 5" />
        </svg>
        <span className={styles.label}>{texts.label}</span>
        {!canUse && <ProMark plan={access.getRequiredPlan('personInFront')} />}
        <span className={styles.switch} aria-hidden="true" />
      </button>
      {isOn && <p className={styles.hint}>{texts.hint}</p>}
    </div>
  );
};

export { PersonFrontToggle };
