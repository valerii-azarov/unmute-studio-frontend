import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ui } from '../content/ui';
import { firebase } from '../firebase/firebase';
import { transitionUtils } from '../transitions/transitionUtils';
import { authUtils } from '../utils/authUtils';
import { AuthContext, type AuthContextValue, type AuthStatus } from './authContext';

const RETURN_RESET_DELAY_MS = 1000;

type AuthProviderProps = {
  children: ReactNode;
};

const AuthProvider = ({ children }: AuthProviderProps) => {
  const { auth, googleProvider, isConfigured } = firebase;
  const [status, setStatus] = useState<AuthStatus>(auth ? 'loading' : 'signedOut');
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(isConfigured ? null : ui.auth.errors.notConfigured);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [returnWatcher] = useState(() =>
    authUtils.createReturnWatcher(() => setIsSigningIn(false), RETURN_RESET_DELAY_MS),
  );
  const attemptRef = useRef(0);

  useEffect(() => returnWatcher.stop, [returnWatcher]);

  useEffect(() => {
    if (!auth) return;

    getRedirectResult(auth).catch((redirectError: unknown) => {
      console.error(redirectError);
      if (!authUtils.isUserCancel(redirectError)) setError(authUtils.getErrorMessage(redirectError));
    });

    let isFirstAnswer = true;
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      const apply = () => {
        setUser(nextUser);
        setStatus(nextUser ? 'signedIn' : 'signedOut');
      };
      if (isFirstAnswer) {
        isFirstAnswer = false;
        apply();
        return;
      }
      transitionUtils.runAuthTransition(Boolean(nextUser), apply);
    });

    return () => {
      unsubscribe();
    };
  }, [auth]);

  const value = useMemo<AuthContextValue>(() => {
    const showError = (signInError: unknown) => {
      console.error(signInError);
      setError(authUtils.getErrorMessage(signInError));
    };

    const signIn = () => {
      if (!auth) return;

      const attempt = attemptRef.current + 1;
      attemptRef.current = attempt;
      setError(null);
      setIsSigningIn(true);
      returnWatcher.start();

      const handlePopupError = (popupError: unknown) => {
        if (authUtils.shouldFallbackToRedirect(popupError)) return signInWithRedirect(auth, googleProvider);
        if (!authUtils.isUserCancel(popupError)) showError(popupError);
      };

      const finish = () => {
        if (attempt !== attemptRef.current) return;
        returnWatcher.stop();
        setIsSigningIn(false);
      };

      signInWithPopup(auth, googleProvider).catch(handlePopupError).catch(showError).finally(finish);
    };

    const signOut = () => {
      if (!auth) return;
      firebaseSignOut(auth).catch((signOutError: unknown) => {
        console.error(signOutError);
      });
    };

    return { status, user, error, isConfigured, isSigningIn, signIn, signOut };
  }, [auth, googleProvider, isConfigured, status, user, error, isSigningIn, returnWatcher]);

  return <AuthContext value={value}>{children}</AuthContext>;
};

export { AuthProvider };
