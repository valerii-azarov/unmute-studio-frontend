import { getRedirectResult, onAuthStateChanged, type Auth, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import type { AuthStatus } from '../context/authContext';
import { transitionUtils } from '../transitions/transitionUtils';
import { authUtils } from '../utils/authUtils';
import { useLatestRef } from './useLatestRef';

const useAuthSession = (auth: Auth | null, onError: (error: unknown) => void) => {
  const [status, setStatus] = useState<AuthStatus>(auth ? 'loading' : 'signedOut');
  const [user, setUser] = useState<User | null>(null);
  const onErrorRef = useLatestRef(onError);

  useEffect(() => {
    if (!auth) return;

    getRedirectResult(auth).catch((redirectError: unknown) => {
      if (authUtils.isUserCancel(redirectError)) console.error(redirectError);
      else onErrorRef.current(redirectError);
    });

    let isFirstAnswer = true;
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      const apply = () => {
        setUser(nextUser);
        setStatus(nextUser ? 'signedIn' : 'signedOut');
      };
      if (!isFirstAnswer) return transitionUtils.runAuthTransition(Boolean(nextUser), apply);

      isFirstAnswer = false;
      apply();
    });

    return () => {
      unsubscribe();
    };
  }, [auth, onErrorRef]);

  return { status, user };
};

export { useAuthSession };
