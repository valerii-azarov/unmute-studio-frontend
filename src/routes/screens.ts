import { lazyScreenUtils } from './utils/lazyScreenUtils';

const Home = lazyScreenUtils.lazyScreen(() => import('../screens/Home/Home'), 'Home');

const DesignEditor = lazyScreenUtils.lazyScreen(() => import('../screens/DesignEditor/DesignEditor'), 'DesignEditor');

const Editor = lazyScreenUtils.lazyScreen(() => import('../screens/Editor/Editor'), 'Editor');

const screens = {
  Home,
  DesignEditor,
  Editor,
};

export { screens };
