const PROPERTY_RANGES = {
  fontSize: { min: 12, max: 400 },
  lineHeight: { min: 0.8, max: 2, step: 0.02 },
  strokeWidth: { min: 1, max: 60 },
  cornerRadius: { min: 0, max: 300 },
  opacityPercent: { min: 0, max: 100 },
  letterSpacing: { min: -0.08, max: 0.3, step: 0.01 },
  effectStrength: { min: 10, max: 100 },
  curve: { min: -100, max: 100 },
};

const DEFAULT_STROKE_WIDTH = 4;

export { PROPERTY_RANGES, DEFAULT_STROKE_WIDTH };
