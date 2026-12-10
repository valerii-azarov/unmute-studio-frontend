import { useRef } from 'react';
import { ui } from '../../content/ui';
import { useCurveDrag } from '../../hooks/useCurveDrag';
import { photoCurveUtils } from '../../photo/photoCurveUtils';
import { photoHistogramUtils } from '../../photo/photoHistogramUtils';
import type { CurveChannel, CurvePoint } from '../../photo/photoTypes';
import styles from './CurveEditor.module.scss';

const SIZE = 256;
const GRID = [SIZE / 4, SIZE / 2, (SIZE * 3) / 4];

type CurveEditorProps = {
  channel: CurveChannel;
  points: CurvePoint[];
  histogram: number[] | null;
  onPreview: (points: CurvePoint[]) => void;
  onCommit: () => void;
};

const CurveEditor = ({ channel, points, histogram, onPreview, onCommit }: CurveEditorProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const handlers = useCurveDrag({ svgRef, points, onPreview, onCommit });
  const curvePath = photoCurveUtils.samplePath(points, SIZE);
  const histogramPath = histogram ? photoHistogramUtils.toAreaPath(histogram, SIZE) : null;

  return (
    <svg
      ref={svgRef}
      className={styles.editor}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      data-channel={channel}
      role="img"
      aria-label={ui.photoEditor.curveLabel}
      {...handlers}
    >
      {histogramPath && <path className={styles.histogram} d={histogramPath} />}
      {GRID.map((position) => (
        <g key={position} className={styles.grid}>
          <line x1={position} y1={0} x2={position} y2={SIZE} />
          <line x1={0} y1={position} x2={SIZE} y2={position} />
        </g>
      ))}
      <line className={styles.diagonal} x1={0} y1={SIZE} x2={SIZE} y2={0} />
      <path className={styles.curve} d={curvePath} />
      {points.map((point, index) => (
        <circle
          key={index}
          className={styles.point}
          cx={point.x * SIZE}
          cy={(1 - point.y) * SIZE}
          r={photoCurveUtils.isEndpoint(points, index) ? 5 : 6}
        />
      ))}
    </svg>
  );
};

export { CurveEditor };
