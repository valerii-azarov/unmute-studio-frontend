const SPRING =
  'linear(0, 0.0244, 0.0862, 0.1711, 0.2681, 0.369, 0.468, 0.5611, 0.6458, 0.7208, 0.7857, 0.8405, 0.8858, 0.9225, 0.9514, 0.9738, 0.9904, 1.0024, 1.0107, 1.0158, 1.0187, 1.0198, 1.0197, 1.0187, 1.0172, 1.0153, 1.0133, 1.0113, 1.0094, 1.0076, 1.0061, 1.0047, 1.0036, 1.0026, 1.0018, 1.0012, 1.0007, 1.0003, 1, 0.9998, 1)';
const SETTLE =
  'linear(0, 0.0333, 0.1111, 0.2093, 0.3132, 0.4139, 0.5068, 0.5895, 0.6614, 0.7228, 0.7745, 0.8176, 0.8532, 0.8823, 0.9059, 0.9251, 0.9405, 0.9529, 0.9628, 0.9707, 0.9769, 0.9819, 0.9858, 0.9889, 0.9913, 0.9932, 0.9947, 0.9959, 0.9968, 0.9975, 1)';
const SMOOTH = 'cubic-bezier(0.22, 1, 0.36, 1)';
const REVEAL = 'cubic-bezier(0.7, 0, 0.2, 1)';

const supportsLinear = () => typeof CSS !== 'undefined' && CSS.supports('animation-timing-function', 'linear(0, 1)');

const easings = {
  smooth: SMOOTH,
  reveal: REVEAL,
  spring: (isLowEnd: boolean) => (!isLowEnd && supportsLinear() ? SPRING : SMOOTH),
  settle: (isLowEnd: boolean) => (!isLowEnd && supportsLinear() ? SETTLE : SMOOTH),
};

export { easings };
