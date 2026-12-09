const POLL_MS = 30;
const TIMEOUT_MESSAGE = 'Timeout';

const delay = (delayMs: number) => new Promise<void>((resolve) => window.setTimeout(resolve, delayMs));

const withTimeout = <T>(promise: Promise<T>, timeoutMs: number) => {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(TIMEOUT_MESSAGE)), timeoutMs);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
};

const isTimeout = (error: unknown) => error instanceof Error && error.message === TIMEOUT_MESSAGE;

const settleWithin = (promise: Promise<unknown> | undefined, timeoutMs: number) => {
  return Promise.race([(promise ?? Promise.resolve()).catch(() => undefined), delay(timeoutMs)]).then(() => undefined);
};

const waitFor = <T>(find: () => T | null, timeoutMs: number) => {
  return new Promise<T | null>((resolve) => {
    const startedAt = performance.now();
    const check = () => {
      const found = find();
      if (found || performance.now() - startedAt >= timeoutMs) {
        resolve(found);
        return;
      }
      window.setTimeout(check, POLL_MS);
    };
    check();
  });
};

const asyncUtils = {
  withTimeout,
  isTimeout,
  settleWithin,
  waitFor,
};

export { asyncUtils };
