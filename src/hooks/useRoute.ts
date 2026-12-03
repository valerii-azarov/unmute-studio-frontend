import { useEffect, useRef, useState } from 'react';
import { routeUtils } from '../routes/utils/routeUtils';
import { transitionUtils } from '../transitions/transitionUtils';

const useRoute = () => {
  const [route, setRoute] = useState(routeUtils.getRoute);
  const routeRef = useRef(route);

  useEffect(() => {
    return routeUtils.subscribe((isAnimated) => {
      const previous = routeRef.current;
      const next = routeUtils.getRoute();
      routeRef.current = next;
      const apply = () => setRoute(next);
      if (isAnimated) transitionUtils.runRouteTransition(previous, next, apply);
      else apply();
    });
  }, []);

  return route;
};

export { useRoute };
