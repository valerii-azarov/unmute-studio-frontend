type AuthTransitionStyle = 'blur' | 'circle';

type LowEndMode = 'auto' | 'on' | 'off';

type DesignTransitionStyle = 'zoom' | 'blur';

type TransitionConfig = {
  pageMs: number;
  sharedMs: number;
  authMs: number;
  dialogMs: number;
  closeSpeed: number;
  authStyle: AuthTransitionStyle;
  designStyleDesktop: DesignTransitionStyle;
  designStyleTouch: DesignTransitionStyle;
  lowEndMode: LowEndMode;
  lowEndSpeed: number;
  waitForScreenMs: number;
  waitForDataMs: number;
};

const transitionConfig: TransitionConfig = {
  pageMs: 280,
  sharedMs: 560,
  authMs: 700,
  dialogMs: 520,
  closeSpeed: 0.8,
  authStyle: 'blur',
  designStyleDesktop: 'zoom',
  designStyleTouch: 'blur',
  lowEndMode: 'auto',
  lowEndSpeed: 0.7,
  waitForScreenMs: 900,
  waitForDataMs: 2000,
};

export { transitionConfig, type AuthTransitionStyle, type DesignTransitionStyle, type LowEndMode };
