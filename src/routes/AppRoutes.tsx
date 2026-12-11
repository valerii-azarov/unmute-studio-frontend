import { Suspense, type ReactNode } from 'react';
import { Login } from '../screens/Login/Login';
import type { Route, RouteName } from './routes';
import { screens } from './screens';

const SCREENS: Record<RouteName, (route: Route) => ReactNode> = {
  home: () => <screens.Home />,
  design: (route) => <screens.DesignEditor key={route.params.id} designId={route.params.id} />,
  classic: () => <screens.Editor />,
  profile: () => <screens.Profile />,
  subscription: () => <screens.Subscription />,
  login: () => <Login />,
};

type AppRoutesProps = {
  route: Route;
};

const AppRoutes = ({ route }: AppRoutesProps) => {
  return <Suspense fallback={null}>{SCREENS[route.name](route)}</Suspense>;
};

export { AppRoutes };
