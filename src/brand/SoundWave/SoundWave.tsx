import styles from './SoundWave.module.scss';

const PATTERN = [0.28, 0.5, 0.82, 0.46, 1, 0.64, 0.36, 0.74, 0.52, 0.9, 0.42, 0.6, 0.3, 0.7, 0.4, 0.22];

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
