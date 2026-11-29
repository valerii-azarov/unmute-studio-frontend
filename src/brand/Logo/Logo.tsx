import { MicIcon } from '../MicIcon/MicIcon';
import styles from './Logo.module.scss';

type LogoProps = {
  size?: number;
};

const Logo = ({ size = 44 }: LogoProps) => {
  return (
    <div className={styles.logo} style={{ fontSize: size }}>
      <MicIcon size={size} strokeWidth={1.9} />
      <span className={styles.bar} />
      <span className={styles.word}>UNMUTE</span>
    </div>
  );
};

export { Logo };
