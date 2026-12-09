import type { User } from 'firebase/auth';
import { createContext } from 'react';

type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  error: string | null;
  isConfigured: boolean;
  isSigningIn: boolean;
  signIn: () => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export { AuthContext, type AuthContextValue, type AuthStatus };
