import { ui } from '../../content/ui';
import { classNameUtils } from '../../utils/classNameUtils';
import styles from './ProMark.module.scss';

type ProMarkProps = {
  tone?: 'lime' | 'ink';
  className?: string;
};

const ProMark = ({ tone = 'lime', className }: ProMarkProps) => {
  return (
    <span className={classNameUtils.join(styles.mark, className)} data-tone={tone}>
      {ui.subscription.editorBadges.pro}
    </span>
  );
};

export { ProMark };
