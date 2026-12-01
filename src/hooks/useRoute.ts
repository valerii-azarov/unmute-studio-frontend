import { useEffect, useState } from 'react';
import { routeUtils } from '../routes/utils/routeUtils';

const useRoute = () => {
  const [route, setRoute] = useState(routeUtils.getRoute);

  useEffect(() => {
    return routeUtils.subscribe(() => setRoute(routeUtils.getRoute()));
  }, []);

  return route;
};

export { useRoute };
