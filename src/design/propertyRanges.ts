const PROPERTY_RANGES = {
  fontSize: { min: 12, max: 400 },
  lineHeight: { min: 0.8, max: 2, step: 0.02 },
  strokeWidth: { min: 1, max: 60 },
  cornerRadius: { min: 0, max: 300 },
  collageGap: { min: 0, max: 80 },
  photoZoom: { min: 100, max: 400 },
  opacityPercent: { min: 0, max: 100 },
  letterSpacing: { min: -0.08, max: 0.3, step: 0.01 },
  effectStrength: { min: 10, max: 100 },
  curve: { min: -100, max: 100 },
  sides: { min: 3, max: 12 },
  points: { min: 4, max: 12 },
  badgePoints: { min: 8, max: 32 },
  bend: { min: -300, max: 300 },
  tableFontSize: { min: 16, max: 60 },
  iconStroke: { min: 0.5, max: 3, step: 0.25 },
};

const DEFAULT_STROKE_WIDTH = 4;

export { PROPERTY_RANGES, DEFAULT_STROKE_WIDTH };
