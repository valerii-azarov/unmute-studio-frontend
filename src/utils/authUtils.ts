import { FirebaseError } from 'firebase/app';
import { ui } from '../content/ui';

const REDIRECT_FALLBACK_CODES = ['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'];

const USER_CANCEL_CODES = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'];

const getCode = (error: unknown) => {
  return error instanceof FirebaseError ? error.code : '';
};

const shouldFallbackToRedirect = (error: unknown) => {
  return REDIRECT_FALLBACK_CODES.includes(getCode(error));
};

const isUserCancel = (error: unknown) => {
  return USER_CANCEL_CODES.includes(getCode(error));
};

const getErrorMessage = (error: unknown) => {
  const code = getCode(error);
  if (code === 'auth/network-request-failed') return ui.auth.errors.network;
  if (code === 'auth/unauthorized-domain') return ui.auth.errors.domain;
  return ui.auth.errors.generic;
};

const getFirstName = (displayName: string | null, email: string | null) => {
  const name = displayName?.trim() || email?.split('@')[0] || '';
  return name.split(/\s+/)[0];
};

const getInitials = (displayName: string | null, email: string | null) => {
  const source = displayName?.trim() || email || '?';
  const parts = source.split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : source[0];
  return letters.toUpperCase();
};

const onReturnToPage = (callback: () => void) => {
  const handle = () => {
    if (document.visibilityState !== 'visible') return;
    stop();
    callback();
  };

  const stop = () => {
    window.removeEventListener('focus', handle);
    document.removeEventListener('visibilitychange', handle);
  };

  window.addEventListener('focus', handle);
  document.addEventListener('visibilitychange', handle);

  return stop;
};

const createReturnWatcher = (onReturn: () => void, delay: number) => {
  let stopListening = () => {};
  let timer: number | undefined;

  const stop = () => {
    stopListening();
    window.clearTimeout(timer);
  };

  const start = () => {
    stop();
    stopListening = onReturnToPage(() => {
      timer = window.setTimeout(onReturn, delay);
    });
  };

  return { start, stop };
};

const authUtils = {
  shouldFallbackToRedirect,
  isUserCancel,
  getErrorMessage,
  getFirstName,
  getInitials,
  onReturnToPage,
  createReturnWatcher,
};

export { authUtils };
