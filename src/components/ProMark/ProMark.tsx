import { ui } from '../../content/ui';
import type { PlanId } from '../../subscription/planTypes';
import { classNameUtils } from '../../utils/classNameUtils';
import styles from './ProMark.module.scss';

type ProMarkProps = {
  plan?: PlanId;
  tone?: 'lime' | 'ink';
  className?: string;
};

const ProMark = ({ plan = 'pro', tone = 'lime', className }: ProMarkProps) => {
  return (
    <span className={classNameUtils.join(styles.mark, className)} data-tone={tone}>
      {ui.subscription.editorBadges[plan]}
    </span>
  );
};

export { ProMark };
