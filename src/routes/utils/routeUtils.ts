import { HOME_ROUTE, LOGIN_ROUTE, ROUTES, type Route, type RouteName } from '../routes';

type RouteState = {
  fromHome?: boolean;
};

const ROUTE_EVENT = 'unmute-route-change';
const RETURN_KEY = 'unmute-studio:return-to';
const PARAM_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

const splitPath = (path: string) => path.split('/').filter(Boolean);

const matchRoute = (name: RouteName, path: string): Route | null => {
  const patternParts = splitPath(ROUTES[name].path);
  const pathParts = splitPath(path);
  if (patternParts.length !== pathParts.length) return null;
  const params: Record<string, string> = {};
  for (const [index, part] of patternParts.entries()) {
    const value = decodeURIComponent(pathParts[index]);
    if (part.startsWith(':')) {
      if (!PARAM_PATTERN.test(value)) return null;
      params[part.slice(1)] = value;
    } else if (part !== value) {
      return null;
    }
  }
  return { name, params };
};

const parsePath = (path: string): Route => {
  const names = Object.keys(ROUTES) as RouteName[];
  for (const name of names) {
    const route = matchRoute(name, path);
    if (route) return route;
  }
  return HOME_ROUTE;
};

const toPath = (route: Route) => {
  const parts = splitPath(ROUTES[route.name].path).map((part) => {
    return part.startsWith(':') ? encodeURIComponent(route.params[part.slice(1)] ?? '') : part;
  });
  return `/${parts.join('/')}`;
};

const normalizeUrl = () => {
  const { hash, pathname, search } = window.location;
  const source = hash.startsWith('#/') ? hash.slice(1) : pathname;
  const path = toPath(parsePath(source));
  if (path === pathname && !hash.startsWith('#/')) return;
  window.history.replaceState(window.history.state, '', `${path}${search}`);
};

const getRoute = () => parsePath(window.location.pathname);

const notify = () => window.dispatchEvent(new Event(ROUTE_EVENT));

const navigate = (route: Route, state: RouteState = {}) => {
  window.history.pushState(state, '', toPath(route));
  notify();
};

const replace = (route: Route) => {
  window.history.replaceState({}, '', toPath(route));
  notify();
};

const openFromHome = (route: Route) => navigate(route, { fromHome: true });

const goHome = () => {
  const state = window.history.state as RouteState | null;
  if (state?.fromHome) {
    window.history.back();
    return;
  }
  replace(HOME_ROUTE);
};

const sendToLogin = () => {
  const route = getRoute();
  if (ROUTES[route.name].access === 'guest') return;
  try {
    sessionStorage.setItem(RETURN_KEY, toPath(route));
  } catch (error) {
    console.error(error);
  }
  replace(LOGIN_ROUTE);
};

const leaveLogin = () => {
  let target = HOME_ROUTE;
  try {
    const saved = sessionStorage.getItem(RETURN_KEY);
    sessionStorage.removeItem(RETURN_KEY);
    if (saved) target = parsePath(saved);
  } catch (error) {
    console.error(error);
  }
  replace(ROUTES[target.name].access === 'guest' ? HOME_ROUTE : target);
};

const subscribe = (listener: () => void) => {
  window.addEventListener('popstate', listener);
  window.addEventListener(ROUTE_EVENT, listener);
  return () => {
    window.removeEventListener('popstate', listener);
    window.removeEventListener(ROUTE_EVENT, listener);
  };
};

const routeUtils = {
  normalizeUrl,
  getRoute,
  toPath,
  openFromHome,
  goHome,
  sendToLogin,
  leaveLogin,
  subscribe,
};

export { routeUtils };
