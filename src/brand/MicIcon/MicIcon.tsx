type MicIconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
};

const MicIcon = ({ size = 28, strokeWidth = 2, className }: MicIconProps) => {
  return (
    <svg
      className={className}
      width={(size * 22) / 28}
      height={size}
      viewBox="0 0 22 28"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="6" y="1" width="10" height="17" rx="5" />
      <path d="M2 13a9 9 0 0 0 18 0M11 22v5M6 27h10" />
    </svg>
  );
};

export { MicIcon };
