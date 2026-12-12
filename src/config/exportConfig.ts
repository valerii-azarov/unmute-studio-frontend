import type { PlanFeature } from '../subscription/planTypes';
import type { ExportKind } from '../utils/stageExportUtils';

type ExportResolution = 'low' | 'medium' | 'high';

const EXPORT_KINDS: ExportKind[] = ['png', 'jpg', 'transparent', 'pdf'];
const EXPORT_RESOLUTIONS: ExportResolution[] = ['low', 'medium', 'high'];

const PIXEL_RATIOS: Record<ExportResolution, number> = { low: 0.5, medium: 1, high: 2 };

const KIND_FEATURES: Partial<Record<ExportKind, PlanFeature>> = {
  transparent: 'exportFormats',
  pdf: 'exportFormats',
};

const RESOLUTION_FEATURES: Partial<Record<ExportResolution, PlanFeature>> = {
  high: 'highResolution',
};

const exportConfig = {
  kinds: EXPORT_KINDS,
  resolutions: EXPORT_RESOLUTIONS,
  defaultKind: EXPORT_KINDS[0],
  defaultResolution: EXPORT_RESOLUTIONS[1],
  pixelRatios: PIXEL_RATIOS,
  kindFeatures: KIND_FEATURES,
  resolutionFeatures: RESOLUTION_FEATURES,
};

export { exportConfig, type ExportResolution };
