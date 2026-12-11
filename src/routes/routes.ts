type RouteName = 'home' | 'design' | 'classic' | 'profile' | 'subscription' | 'login';

type RouteAccess = 'private' | 'guest';

type RouteConfig = {
  path: string;
  access: RouteAccess;
};

type Route = {
  name: RouteName;
  params: Record<string, string>;
};

const ROUTES: Record<RouteName, RouteConfig> = {
  home: { path: '/', access: 'private' },
  design: { path: '/design/:id', access: 'private' },
  classic: { path: '/classic', access: 'private' },
  profile: { path: '/profile', access: 'private' },
  subscription: { path: '/subscription', access: 'private' },
  login: { path: '/login', access: 'guest' },
};

const HOME_ROUTE: Route = { name: 'home', params: {} };

const LOGIN_ROUTE: Route = { name: 'login', params: {} };

export { HOME_ROUTE, LOGIN_ROUTE, ROUTES, type Route, type RouteAccess, type RouteName };
