import { useEffect, useState } from 'react';
import { splashConfig } from './config/splashConfig';
import { ui } from './content/ui';
import { useAuth } from './hooks/useAuth';
import { useMinimumDelay } from './hooks/useMinimumDelay';
import { useRoute } from './hooks/useRoute';
import { AppRoutes } from './routes/AppRoutes';
import { ROUTES } from './routes/routes';
import { routeUtils } from './routes/utils/routeUtils';
import { Loading } from './screens/Loading/Loading';

type SplashState = 'visible' | 'leaving' | 'hidden';

const App = () => {
  const { status } = useAuth();
  const route = useRoute();
  const isCheckMinDone = useMinimumDelay(splashConfig.checkMinMs);
  const isChecking = status === 'loading' || !isCheckMinDone;
  const [isOpeningDone, setIsOpeningDone] = useState(false);
  const isOpening = !isChecking && !isOpeningDone;
  const isBooting = isChecking || isOpening;
  const [isSplashHidden, setIsSplashHidden] = useState(false);
  const splash: SplashState = isSplashHidden ? 'hidden' : isBooting ? 'visible' : 'leaving';

  const access = ROUTES[route.name].access;
  const isRouteAllowed =
    (status === 'signedIn' && access === 'private') || (status === 'signedOut' && access === 'guest');

  useEffect(() => {
    if (status === 'signedOut' && access === 'private') routeUtils.sendToLogin();
    if (status === 'signedIn' && access === 'guest') routeUtils.leaveLogin();
  }, [status, access]);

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
      {isRouteAllowed && <AppRoutes route={route} isFallbackVisible={splash === 'hidden'} />}
      {splash !== 'hidden' && (
        <Loading text={isChecking ? ui.auth.loading : ui.home.loading} isOverlay isLeaving={splash === 'leaving'} />
      )}
    </>
  );
};

export default App;
