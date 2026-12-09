import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { ui } from '../content/ui';
import { firebase } from '../firebase/firebase';
import { useAuthSession } from '../hooks/useAuthSession';
import { useGoogleSignIn } from '../hooks/useGoogleSignIn';
import { authUtils } from '../utils/authUtils';
import { AuthContext, type AuthContextValue } from './authContext';

type AuthProviderProps = {
  children: ReactNode;
};

const AuthProvider = ({ children }: AuthProviderProps) => {
  const { auth, googleProvider, isConfigured } = firebase;
  const [error, setError] = useState<string | null>(isConfigured ? null : ui.auth.errors.notConfigured);

  const showError = useCallback((authError: unknown) => {
    console.error(authError);
    setError(authUtils.getErrorMessage(authError));
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const { status, user } = useAuthSession(auth, showError);
  const { isSigningIn, signIn, signOut } = useGoogleSignIn({
    auth,
    provider: googleProvider,
    onStart: clearError,
    onError: showError,
  });

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, error, isConfigured, isSigningIn, signIn, signOut }),
    [status, user, error, isConfigured, isSigningIn, signIn, signOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
};

export { AuthProvider };
