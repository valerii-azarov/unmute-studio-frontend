const prefetched = new Map<string, Promise<unknown>>();

const editorKey = () => 'screen:design';

const designKey = (id: string) => `design:${id}`;

const remember = <T>(key: string, promise: Promise<T>) => {
  prefetched.set(key, promise);
  return promise;
};

const get = <T>(key: string) => prefetched.get(key) as Promise<T> | undefined;

const take = <T>(key: string) => {
  const promise = prefetched.get(key) as Promise<T> | undefined;
  prefetched.delete(key);
  return promise;
};

const prefetchUtils = {
  editorKey,
  designKey,
  remember,
  get,
  take,
};

export { prefetchUtils };
