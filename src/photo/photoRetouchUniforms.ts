import { photoPerspectiveUtils } from './photoPerspectiveUtils';
import { MAX_SPOTS } from './photoPresets';
import type { PhotoRetouch } from './photoTypes';

const PERCENT = 100;
const SPOT_STRIDE = 4;
const PARAM_STRIDE = 2;
const SPOT_KIND_CODES = { heal: 0, clone: 1 } as const;

const getRetouchUniforms = (retouch: PhotoRetouch, hasPersonMask: boolean) => {
  const spots = new Float32Array(MAX_SPOTS * SPOT_STRIDE);
  const params = new Float32Array(MAX_SPOTS * PARAM_STRIDE);
  const shown = retouch.spots.slice(0, MAX_SPOTS);
  shown.forEach((spot, index) => {
    spots.set([spot.targetX, spot.targetY, spot.sourceX, spot.sourceY], index * SPOT_STRIDE);
    params.set([spot.size / PERCENT, SPOT_KIND_CODES[spot.kind]], index * PARAM_STRIDE);
  });

  return {
    perspective: photoPerspectiveUtils.toGlMatrix(photoPerspectiveUtils.getHomography(retouch)),
    spotCount: shown.length,
    spots,
    params,
    smoothing: retouch.smoothing / PERCENT,
    isPersonOnly: retouch.isPersonOnly && hasPersonMask,
  };
};

const photoRetouchUniforms = {
  getRetouchUniforms,
};

export { photoRetouchUniforms };
