import { lazyScreenUtils } from './utils/lazyScreenUtils';

const Home = lazyScreenUtils.lazyScreen(() => import('../screens/Home/Home'), 'Home');

const DesignEditor = lazyScreenUtils.lazyScreen(() => import('../screens/DesignEditor/DesignEditor'), 'DesignEditor');

const Editor = lazyScreenUtils.lazyScreen(() => import('../screens/Editor/Editor'), 'Editor');

const Profile = lazyScreenUtils.lazyScreen(() => import('../screens/Profile/Profile'), 'Profile');

const Subscription = lazyScreenUtils.lazyScreen(() => import('../screens/Subscription/Subscription'), 'Subscription');

const screens = {
  Home,
  DesignEditor,
  Editor,
  Profile,
  Subscription,
};

export { screens };
