import type { IconNode } from 'lucide';
import type { PlanId } from '../../subscription/planTypes';
import { IconGlyph } from '../IconGlyph/IconGlyph';
import { ProMark } from '../ProMark/ProMark';
import styles from './AiToolTile.module.scss';

type AiToolTileProps = {
  number: string;
  icon: IconNode;
  title: string;
  text: string;
  lockedPlan: PlanId | null;
  onClick: () => void;
};

const AiToolTile = ({ number, icon, title, text, lockedPlan, onClick }: AiToolTileProps) => {
  return (
    <button type="button" className={styles.tile} data-locked={lockedPlan !== null} onClick={onClick}>
      <span className={styles.top}>
        <span className={styles.iconBox}>
          <IconGlyph node={icon} className={styles.icon} />
        </span>
        <span className={styles.number}>{number}</span>
      </span>
      <span className={styles.title}>{title}</span>
      <span className={styles.text}>{text}</span>
      {lockedPlan && <ProMark plan={lockedPlan} className={styles.pro} />}
    </button>
  );
};

export { AiToolTile };
