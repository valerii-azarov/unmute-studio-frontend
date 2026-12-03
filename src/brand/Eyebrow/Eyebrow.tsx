import type { ReactNode } from 'react';
import { classNameUtils } from '../../utils/classNameUtils';
import styles from './Eyebrow.module.scss';

type EyebrowProps = {
  children: ReactNode;
  marked?: boolean;
  className?: string;
};

const Eyebrow = ({ children, marked = false, className }: EyebrowProps) => {
  const classNames = classNameUtils.join(styles.eyebrow, marked && styles.marked, className);

  return <div className={classNames}>{children}</div>;
};

export { Eyebrow };
