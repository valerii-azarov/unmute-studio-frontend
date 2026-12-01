import { lazy, type ComponentType } from 'react';

const lazyScreen = <Name extends string, Props extends object>(
  load: () => Promise<Record<Name, ComponentType<Props>>>,
  name: Name,
) => {
  return lazy(async () => ({ default: (await load())[name] }));
};

const lazyScreenUtils = {
  lazyScreen,
};

export { lazyScreenUtils };
