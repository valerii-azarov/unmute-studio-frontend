import { createElement, lazy, useState, type ComponentType } from 'react';

const lazyScreen = <Name extends string, Props extends object>(
  load: () => Promise<Record<Name, ComponentType<Props>>>,
  name: Name,
) => {
  let loaded: ComponentType<Props> | null = null;
  let pending: Promise<ComponentType<Props>> | null = null;

  const preload = () => {
    pending ??= load().then((module) => {
      loaded = module[name];
      return loaded;
    });
    return pending;
  };

  const LazyScreen = lazy(async () => ({ default: await preload() }));

  const Screen = (props: Props) => {
    const [Component] = useState<ComponentType<Props>>(() => loaded ?? (LazyScreen as unknown as ComponentType<Props>));
    return createElement(Component, props);
  };

  return Object.assign(Screen, { preload });
};

const lazyScreenUtils = {
  lazyScreen,
};

export { lazyScreenUtils };
