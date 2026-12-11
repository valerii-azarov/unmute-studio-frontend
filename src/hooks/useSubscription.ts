import { useEffect, useState } from 'react';
import { grantUtils, type Grant } from '../subscription/grantUtils';
import { useAuth } from './useAuth';

type LoadedGrant = {
  email: string;
  grant: Grant | null;
};

const grantCache = new Map<string, Grant | null>();

const useSubscription = () => {
  const { user } = useAuth();
  const email = user?.emailVerified ? user.email : null;
  const [loaded, setLoaded] = useState<LoadedGrant | null>(null);

  useEffect(() => {
    if (!email || grantCache.has(email)) return;

    let isActive = true;
    grantUtils
      .read(email)
      .then((grant) => {
        grantCache.set(email, grant);
        if (isActive) setLoaded({ email, grant });
      })
      .catch((error: unknown) => {
        console.error(error);
        if (isActive) setLoaded({ email, grant: null });
      });
    return () => {
      isActive = false;
    };
  }, [email]);

  const isReady = !email || grantCache.has(email) || loaded?.email === email;
  const loadedGrant = loaded?.email === email ? loaded.grant : null;
  const grant = email ? (grantCache.get(email) ?? loadedGrant) : null;

  return { status: isReady ? 'ready' : 'loading', grant, isGifted: grant !== null };
};

export { useSubscription };
