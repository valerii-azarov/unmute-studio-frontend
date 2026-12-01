import { Suspense, type ReactNode } from 'react';
import { ui } from '../content/ui';
import { Loading } from '../screens/Loading/Loading';
import { Login } from '../screens/Login/Login';
import type { Route, RouteName } from './routes';
import { lazyScreenUtils } from './utils/lazyScreenUtils';

const Home = lazyScreenUtils.lazyScreen(() => import('../screens/Home/Home'), 'Home');

const DesignEditor = lazyScreenUtils.lazyScreen(() => import('../screens/DesignEditor/DesignEditor'), 'DesignEditor');

const Editor = lazyScreenUtils.lazyScreen(() => import('../screens/Editor/Editor'), 'Editor');

const SCREENS: Record<RouteName, (route: Route) => ReactNode> = {
  home: () => <Home />,
  design: (route) => <DesignEditor key={route.params.id} designId={route.params.id} />,
  classic: () => <Editor />,
  login: () => <Login />,
};

type AppRoutesProps = {
  route: Route;
  isFallbackVisible: boolean;
};

const AppRoutes = ({ route, isFallbackVisible }: AppRoutesProps) => {
  return (
    <Suspense fallback={isFallbackVisible ? <Loading text={ui.home.loading} isIntroSkipped /> : null}>
      {SCREENS[route.name](route)}
    </Suspense>
  );
};

export { AppRoutes };
