import { lazy, Suspense, useEffect, useState } from 'react';
import { splashConfig } from './config/splashConfig';
import { ui } from './content/ui';
import { useAuth } from './hooks/useAuth';
import { useMinimumDelay } from './hooks/useMinimumDelay';
import { useRoute } from './hooks/useRoute';
import { Loading } from './screens/Loading/Loading';
import { Login } from './screens/Login/Login';

type SplashState = 'visible' | 'leaving' | 'hidden';

const Home = lazy(() => import('./screens/Home/Home').then((module) => ({ default: module.Home })));

const DesignEditor = lazy(() => {
  return import('./screens/DesignEditor/DesignEditor').then((module) => ({ default: module.DesignEditor }));
});

const Editor = lazy(() => import('./screens/Editor/Editor').then((module) => ({ default: module.Editor })));

const App = () => {
  const { status } = useAuth();
  const route = useRoute();
  const isCheckMinDone = useMinimumDelay(splashConfig.checkMinMs);
  const isChecking = status === 'loading' || !isCheckMinDone;
  const [isOpeningDone, setIsOpeningDone] = useState(false);
  const isOpening = !isChecking && status === 'signedIn' && !isOpeningDone;
  const isBooting = isChecking || isOpening;
  const [isSplashHidden, setIsSplashHidden] = useState(false);
  const splash: SplashState = isSplashHidden ? 'hidden' : isBooting ? 'visible' : 'leaving';

  useEffect(() => {
    if (!isOpening) return;
    const timer = window.setTimeout(() => setIsOpeningDone(true), splashConfig.openingMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isOpening]);

  useEffect(() => {
    if (isBooting) return;
    const timer = window.setTimeout(() => setIsSplashHidden(true), splashConfig.exitMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isBooting]);

  return (
    <>
      {status === 'signedOut' && <Login />}
      {status === 'signedIn' && (
        <Suspense fallback={splash === 'hidden' ? <Loading text={ui.home.loading} isIntroSkipped /> : null}>
          {route.name === 'home' && <Home />}
          {route.name === 'design' && <DesignEditor key={route.id} designId={route.id} />}
          {route.name === 'classic' && <Editor />}
        </Suspense>
      )}
      {splash !== 'hidden' && (
        <Loading text={isChecking ? ui.auth.loading : ui.home.loading} isOverlay isLeaving={splash === 'leaving'} />
      )}
    </>
  );
};

export default App;
