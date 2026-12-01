import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { ui } from '../content/ui';
import { AuthContext, type AuthContextValue, type AuthStatus } from './authContext';
import { firebase } from '../firebase/firebase';
import { authUtils } from '../utils/authUtils';
import { transitionUtils } from '../utils/transitionUtils';

const RETURN_RESET_DELAY = 1000;

type AuthProviderProps = {
  children: ReactNode;
};

const AuthProvider = ({ children }: AuthProviderProps) => {
  const { auth, googleProvider, isConfigured } = firebase;
  const [status, setStatus] = useState<AuthStatus>(auth ? 'loading' : 'signedOut');
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(isConfigured ? null : ui.auth.errors.notConfigured);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const stopWaitingRef = useRef<() => void>(() => {});
  const resetTimerRef = useRef<number | undefined>(undefined);
  const attemptRef = useRef(0);

  useEffect(() => {
    return () => {
      stopWaitingRef.current();
      window.clearTimeout(resetTimerRef.current);
    };
  }, []);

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
    const signIn = () => {
      if (!auth) return;
      const attempt = attemptRef.current + 1;
      attemptRef.current = attempt;
      setError(null);
      setIsSigningIn(true);

      stopWaitingRef.current();
      window.clearTimeout(resetTimerRef.current);
      stopWaitingRef.current = authUtils.onReturnToPage(() => {
        resetTimerRef.current = window.setTimeout(() => setIsSigningIn(false), RETURN_RESET_DELAY);
      });

      signInWithPopup(auth, googleProvider)
        .catch((popupError: unknown) => {
          if (authUtils.shouldFallbackToRedirect(popupError)) return signInWithRedirect(auth, googleProvider);
          if (authUtils.isUserCancel(popupError)) return;
          console.error(popupError);
          setError(authUtils.getErrorMessage(popupError));
        })
        .catch((redirectError: unknown) => {
          console.error(redirectError);
          setError(authUtils.getErrorMessage(redirectError));
        })
        .finally(() => {
          if (attempt !== attemptRef.current) return;
          stopWaitingRef.current();
          window.clearTimeout(resetTimerRef.current);
          setIsSigningIn(false);
        });
    };

    const signOut = () => {
      if (!auth) return;
      firebaseSignOut(auth).catch((signOutError: unknown) => {
        console.error(signOutError);
      });
    };

    return { status, user, error, isConfigured, isSigningIn, signIn, signOut };
  }, [auth, googleProvider, isConfigured, status, user, error, isSigningIn]);

  return <AuthContext value={value}>{children}</AuthContext>;
};

export { AuthProvider };
