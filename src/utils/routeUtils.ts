type Route = { name: 'home' } | { name: 'design'; id: string } | { name: 'classic' };

type RouteState = {
  fromHome?: boolean;
};

const ROUTE_EVENT = 'unmute-route-change';
const DESIGN_PATTERN = /^#\/design\/([A-Za-z0-9_-]{1,64})$/;

const parseRoute = (hash: string): Route => {
  const designMatch = DESIGN_PATTERN.exec(hash);
  if (designMatch) return { name: 'design', id: designMatch[1] };
  if (hash === '#/classic') return { name: 'classic' };
  return { name: 'home' };
};

const toHash = (route: Route) => {
  if (route.name === 'design') return `#/design/${route.id}`;
  if (route.name === 'classic') return '#/classic';
  return '#/';
};

const getRoute = () => parseRoute(window.location.hash);

const navigate = (route: Route, state: RouteState = {}) => {
  window.history.pushState(state, '', toHash(route));
  window.dispatchEvent(new Event(ROUTE_EVENT));
};

const replace = (route: Route) => {
  window.history.replaceState({}, '', toHash(route));
  window.dispatchEvent(new Event(ROUTE_EVENT));
};

const openFromHome = (route: Route) => navigate(route, { fromHome: true });

const goHome = () => {
  const state = window.history.state as RouteState | null;
  if (state?.fromHome) {
    window.history.back();
    return;
  }
  replace({ name: 'home' });
};

const subscribe = (listener: () => void) => {
  window.addEventListener('popstate', listener);
  window.addEventListener('hashchange', listener);
  window.addEventListener(ROUTE_EVENT, listener);
  return () => {
    window.removeEventListener('popstate', listener);
    window.removeEventListener('hashchange', listener);
    window.removeEventListener(ROUTE_EVENT, listener);
  };
};

const routeUtils = {
  getRoute,
  openFromHome,
  goHome,
  replace,
  subscribe,
};

export { routeUtils, type Route };
