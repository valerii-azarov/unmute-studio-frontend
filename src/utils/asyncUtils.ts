const POLL_MS = 30;
const TIMEOUT_MESSAGE = 'Timeout';

const delay = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const withTimeout = <T>(promise: Promise<T>, ms: number) => {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(TIMEOUT_MESSAGE)), ms);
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

const settleWithin = (promise: Promise<unknown> | undefined, ms: number) => {
  return Promise.race([(promise ?? Promise.resolve()).catch(() => undefined), delay(ms)]).then(() => undefined);
};

const waitFor = <T>(find: () => T | null, ms: number) => {
  return new Promise<T | null>((resolve) => {
    const startedAt = performance.now();
    const check = () => {
      const found = find();
      if (found || performance.now() - startedAt >= ms) {
        resolve(found);
        return;
      }
      window.setTimeout(check, POLL_MS);
    };
    check();
  });
};

const asyncUtils = {
  delay,
  withTimeout,
  isTimeout,
  settleWithin,
  waitFor,
};

export { asyncUtils };
