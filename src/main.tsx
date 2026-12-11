import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/unbounded/400.css';
import '@fontsource/unbounded/600.css';
import '@fontsource/unbounded/800.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/700.css';
import '@fontsource/marck-script/400.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './styles/global.scss';
import App from './App';
import { AuthProvider } from './context/AuthProvider';
import { routeUtils } from './routes/utils/routeUtils';
import { transitionUtils } from './transitions/transitionUtils';

routeUtils.normalizeUrl();
window.history.scrollRestoration = 'manual';
transitionUtils.init();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
);
