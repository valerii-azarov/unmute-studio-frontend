import { ui } from '../../content/ui';
import type { ElementPatch, ImageElement } from '../../design/types';
import { useOnceHint } from '../../hooks/useOnceHint';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import type { PlanFeature } from '../../subscription/planTypes';
import { ProMark } from '../ProMark/ProMark';
import styles from './AiNextSteps.module.scss';

const HINT_NAME = 'ai-next-steps';
const TEXTS = ui.ai.nextSteps;

type NextStep = {
  key: string;
  label: string;
  feature: PlanFeature;
  run: () => void;
};

type AiNextStepsProps = {
  element: ImageElement;
  onChange: (patch: ElementPatch) => void;
  onOpenBrush: () => void;
};

const AiNextSteps = ({ element, onChange, onOpenBrush }: AiNextStepsProps) => {
  const hint = useOnceHint(HINT_NAME);
  const access = usePlanAccess();
  const steps: NextStep[] = [
    {
      key: 'blur',
      label: TEXTS.blur,
      feature: 'backgroundStyles',
      run: () => onChange({ backdrop: { kind: 'blur', blur: 'medium' } }),
    },
    {
      key: 'front',
      label: TEXTS.front,
      feature: 'personInFront',
      run: () => onChange({ isPersonInFront: true }),
    },
    { key: 'brush', label: TEXTS.brush, feature: 'brush', run: onOpenBrush },
  ];
  const visibleSteps = steps
    .filter((step) => step.key !== 'blur' || !element.backdrop)
    .filter((step) => step.key !== 'front' || !element.isPersonInFront)
    .map((step) => ({ ...step, lockedPlan: access.can(step.feature) ? null : access.getRequiredPlan(step.feature) }));

  if (!hint.isVisible) return null;

  const handleStep = (step: NextStep) => {
    hint.dismiss();
    if (access.can(step.feature)) step.run();
    else access.requestUpgrade(step.feature);
  };

  return (
    <section className={styles.card} aria-label={TEXTS.title}>
      <div className={styles.head}>
        <span className={styles.title}>{TEXTS.title}</span>
        <button type="button" className={styles.close} aria-label={TEXTS.close} onClick={hint.dismiss}>
          <svg className={styles.closeIcon} viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>
      <p className={styles.text}>{TEXTS.text}</p>
      <div className={styles.steps}>
        {visibleSteps.map((step) => (
          <button key={step.key} type="button" className={styles.step} onClick={() => handleStep(step)}>
            <span className={styles.stepLabel}>{step.label}</span>
            {step.lockedPlan && <ProMark plan={step.lockedPlan} />}
          </button>
        ))}
      </div>
    </section>
  );
};

export { AiNextSteps };
