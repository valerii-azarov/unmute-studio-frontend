type AuthTransitionStyle = 'blur' | 'circle';

type TransitionConfig = {
  pageMs: number;
  sharedMs: number;
  authMs: number;
  authStyle: AuthTransitionStyle;
  waitForScreenMs: number;
};

const transitionConfig: TransitionConfig = {
  pageMs: 280,
  sharedMs: 420,
  authMs: 700,
  authStyle: 'blur',
  waitForScreenMs: 900,
};

export { transitionConfig, type AuthTransitionStyle };
