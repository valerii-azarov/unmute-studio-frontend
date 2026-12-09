import {
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type Auth,
  type AuthProvider,
} from 'firebase/auth';
import { useCallback, useEffect, useRef, useState } from 'react';
import { authUtils } from '../utils/authUtils';

const RETURN_RESET_DELAY_MS = 1000;

type GoogleSignInOptions = {
  auth: Auth | null;
  provider: AuthProvider;
  onStart: () => void;
  onError: (error: unknown) => void;
};

const useGoogleSignIn = ({ auth, provider, onStart, onError }: GoogleSignInOptions) => {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [returnWatcher] = useState(() =>
    authUtils.createReturnWatcher(() => setIsSigningIn(false), RETURN_RESET_DELAY_MS),
  );
  const attemptRef = useRef(0);

  useEffect(() => returnWatcher.stop, [returnWatcher]);

  const signIn = useCallback(() => {
    if (!auth) return;

    const attempt = attemptRef.current + 1;
    attemptRef.current = attempt;
    onStart();
    setIsSigningIn(true);
    returnWatcher.start();

    const handlePopupError = (popupError: unknown) => {
      if (authUtils.shouldFallbackToRedirect(popupError)) return signInWithRedirect(auth, provider);
      if (!authUtils.isUserCancel(popupError)) onError(popupError);
    };

    const finish = () => {
      if (attempt !== attemptRef.current) return;

      returnWatcher.stop();
      setIsSigningIn(false);
    };

    signInWithPopup(auth, provider).catch(handlePopupError).catch(onError).finally(finish);
  }, [auth, provider, onStart, onError, returnWatcher]);

  const signOut = useCallback(() => {
    if (!auth) return;

    firebaseSignOut(auth).catch((signOutError: unknown) => console.error(signOutError));
  }, [auth]);

  return { isSigningIn, signIn, signOut };
};

export { useGoogleSignIn };
