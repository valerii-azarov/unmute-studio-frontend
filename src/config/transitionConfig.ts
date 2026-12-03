type AuthTransitionStyle = 'blur' | 'circle';

type LowEndMode = 'auto' | 'on' | 'off';

type TransitionConfig = {
  pageMs: number;
  sharedMs: number;
  authMs: number;
  authStyle: AuthTransitionStyle;
  lowEndMode: LowEndMode;
  lowEndSpeed: number;
  waitForScreenMs: number;
  waitForDataMs: number;
};

const transitionConfig: TransitionConfig = {
  pageMs: 280,
  sharedMs: 560,
  authMs: 700,
  authStyle: 'blur',
  lowEndMode: 'auto',
  lowEndSpeed: 0.7,
  waitForScreenMs: 900,
  waitForDataMs: 2000,
};

export { transitionConfig, type AuthTransitionStyle, type LowEndMode };
