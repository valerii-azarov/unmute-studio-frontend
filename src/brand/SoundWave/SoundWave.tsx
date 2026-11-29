import { brandDrawUtils } from '../../utils/brandDrawUtils';
import styles from './SoundWave.module.scss';

const PATTERN = brandDrawUtils.SOUND_WAVE_PATTERN;

type SoundWaveProps = {
  bars?: number;
  height?: number;
  barWidth?: number;
  gap?: number;
};

const SoundWave = ({ bars = 16, height = 48, barWidth = 6, gap = 6 }: SoundWaveProps) => {
  return (
    <div className={styles.wave} style={{ height, gap }} aria-hidden="true">
      {Array.from({ length: bars }, (_, index) => {
        return (
          <span
            key={index}
            className={styles.bar}
            style={{ width: barWidth, height: `${PATTERN[index % PATTERN.length] * 100}%` }}
          />
        );
      })}
    </div>
  );
};

export { SoundWave };
