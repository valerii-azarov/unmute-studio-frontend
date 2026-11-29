import type { ReactNode } from 'react';
import styles from './Eyebrow.module.scss';

type EyebrowProps = {
  children: ReactNode;
  marked?: boolean;
  className?: string;
};

const Eyebrow = ({ children, marked = false, className }: EyebrowProps) => {
  const classNames = [styles.eyebrow, marked && styles.marked, className].filter(Boolean).join(' ');

  return <div className={classNames}>{children}</div>;
};

export { Eyebrow };
