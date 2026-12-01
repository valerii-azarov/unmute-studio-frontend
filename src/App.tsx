import { lazy, Suspense } from 'react';
import { ui } from './content/ui';
import { useAuth } from './hooks/useAuth';
import { useRoute } from './hooks/useRoute';
import { Loading } from './screens/Loading/Loading';
import { Login } from './screens/Login/Login';

const Home = lazy(() => import('./screens/Home/Home').then((module) => ({ default: module.Home })));

const DesignEditor = lazy(() => {
  return import('./screens/DesignEditor/DesignEditor').then((module) => ({ default: module.DesignEditor }));
});

const Editor = lazy(() => import('./screens/Editor/Editor').then((module) => ({ default: module.Editor })));

const App = () => {
  const { status } = useAuth();
  const route = useRoute();

  if (status === 'loading') return <Loading />;
  if (status === 'signedOut') return <Login />;

  return (
    <Suspense fallback={<Loading text={ui.home.loading} />}>
      {route.name === 'home' && <Home />}
      {route.name === 'design' && <DesignEditor key={route.id} designId={route.id} />}
      {route.name === 'classic' && <Editor />}
    </Suspense>
  );
};

export default App;
