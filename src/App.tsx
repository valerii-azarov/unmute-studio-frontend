import { useEffect } from 'react';
import { ui } from './content/ui';
import type { AuthStatus } from './context/authContext';
import { useAuth } from './hooks/useAuth';
import { useRoute } from './hooks/useRoute';
import { useSplash } from './hooks/useSplash';
import { AppRoutes } from './routes/AppRoutes';
import { ROUTES, type RouteAccess } from './routes/routes';
import { routeUtils } from './routes/utils/routeUtils';
import { Loading } from './screens/Loading/Loading';

const getAllowedAccess = (status: AuthStatus): RouteAccess | null => {
  if (status === 'loading') return null;
  return status === 'signedIn' ? 'private' : 'guest';
};

const App = () => {
  const { status } = useAuth();
  const route = useRoute();
  const splash = useSplash(status === 'loading');
  const access = ROUTES[route.name].access;
  const allowedAccess = getAllowedAccess(status);
  const isRouteAllowed = access === allowedAccess;

  useEffect(() => {
    if (!allowedAccess || access === allowedAccess) return;
    if (allowedAccess === 'private') routeUtils.leaveLogin();
    else routeUtils.sendToLogin();
  }, [access, allowedAccess]);

  return (
    <>
      {isRouteAllowed && <AppRoutes route={route} />}
      {splash.isVisible && (
        <Loading
          text={splash.isChecking ? ui.auth.loading : ui.home.loading}
          isOpening={!splash.isChecking}
          isOverlay
          isLeaving={splash.isLeaving}
        />
      )}
    </>
  );
};

export default App;
