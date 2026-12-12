import { CircleDashed, Paintbrush, Sunset, type IconNode } from 'lucide';
import type { MaskKind } from '../../../photo/photoTypes';

const KIND_ICONS: Record<MaskKind, IconNode> = {
  linear: Sunset,
  radial: CircleDashed,
  brush: Paintbrush,
};

const PERCENT = 100;

const getKindIcon = (kind: MaskKind) => KIND_ICONS[kind];

const formatNumber = (index: number) => String(index + 1).padStart(2, '0');

const toBrushPercent = (size: number) => Math.round(size * PERCENT);

const fromBrushPercent = (percent: number) => percent / PERCENT;

const photoMaskToolsUtils = {
  getKindIcon,
  formatNumber,
  toBrushPercent,
  fromBrushPercent,
};

export { photoMaskToolsUtils };
