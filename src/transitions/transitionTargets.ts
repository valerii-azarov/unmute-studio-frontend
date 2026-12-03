type ScreenName = 'home' | 'design' | 'classic' | 'login';

const findCard = (id: string | undefined) => {
  return id ? document.querySelector<HTMLElement>(`[data-vt-card="${CSS.escape(id)}"]`) : null;
};

const findStage = () => document.querySelector<HTMLElement>('[data-vt-stage]');

const findScreen = (name: ScreenName) => document.querySelector<HTMLElement>(`[data-screen="${name}"]`);

const findAuthScreen = (isSignedIn: boolean) => {
  const selector = isSignedIn ? '[data-screen]:not([data-screen="login"])' : '[data-screen="login"]';
  return document.querySelector<HTMLElement>(selector);
};

const transitionTargets = {
  findCard,
  findStage,
  findScreen,
  findAuthScreen,
};

export { transitionTargets };
