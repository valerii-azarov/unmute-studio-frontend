import styles from './SocialIcon.module.scss';

const ICON_PATHS = {
  heart: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
  comment: ['M20 12a8 8 0 1 1-3.2-6.4A8 8 0 0 1 20 12z', 'M20 12v8l-3.5-2'],
  send: ['M21 4 10 14', 'M21 4l-7 17-4-7-7-4z'],
  save: ['M6 3h12v18l-6-5-6 5z'],
  more: ['M5 12h.01', 'M12 12h.01', 'M19 12h.01'],
  carousel: ['M8 8h12v12H8z', 'M4 16V4h12'],
};

type SocialIconName = keyof typeof ICON_PATHS;

type SocialIconProps = {
  name: SocialIconName;
  className?: string;
};

const SocialIcon = ({ name, className }: SocialIconProps) => {
  return (
    <svg className={className ?? styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      {ICON_PATHS[name].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
};

export { SocialIcon };
