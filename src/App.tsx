import { useAuth } from './hooks/useAuth';
import { Editor } from './screens/Editor/Editor';
import { Loading } from './screens/Loading/Loading';
import { Login } from './screens/Login/Login';

const App = () => {
  const { status } = useAuth();

  if (status === 'loading') return <Loading />;
  if (status === 'signedOut') return <Login />;
  return <Editor />;
};

export default App;
