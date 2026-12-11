import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { backgroundRemovalUtils } from '../ai/backgroundRemovalUtils';
import {
  cutoutBrushUtils,
  type BrushLayers,
  type BrushMode,
  type BrushPoint,
  type BrushStroke,
} from '../ai/cutoutBrushUtils';

type CutoutBrushInput = {
  cutoutSrc: string;
  originalSrc: string;
  onDone: (src: string) => void;
  onCancel: () => void;
};

type LoadState = 'loading' | 'ready' | 'failed';

const DEFAULT_SIZE = 48;
const DEFAULT_SOFTNESS = 40;
const PERCENT = 100;

const getContext = (canvas: HTMLCanvasElement | null) => canvas?.getContext('2d') ?? null;

const toImagePoint = (canvas: HTMLCanvasElement, event: PointerEvent<HTMLElement>): BrushPoint => {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
};

const getImageScale = (canvas: HTMLCanvasElement) => canvas.width / Math.max(1, canvas.getBoundingClientRect().width);

const useCutoutBrush = ({ cutoutSrc, originalSrc, onDone, onCancel }: CutoutBrushInput) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<BrushLayers | null>(null);
  const activeRef = useRef<{ pointerId: number; stroke: BrushStroke } | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);
  const [mode, setMode] = useState<BrushMode>('erase');
  const [brushSize, setBrushSize] = useState(DEFAULT_SIZE);
  const [softness, setSoftness] = useState(DEFAULT_SOFTNESS);
  const [strokes, setStrokes] = useState<BrushStroke[]>([]);
  const [redoStrokes, setRedoStrokes] = useState<BrushStroke[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isActive = true;
    cutoutBrushUtils
      .loadLayers(cutoutSrc, originalSrc)
      .then((layers) => {
        if (!isActive) return;
        layersRef.current = layers;
        setImageSize({ width: layers.original.width, height: layers.original.height });
        setLoadState('ready');
      })
      .catch((error: unknown) => {
        console.error(error);
        if (isActive) setLoadState('failed');
      });
    return () => {
      isActive = false;
    };
  }, [cutoutSrc, originalSrc]);

  const redraw = useCallback((nextStrokes: BrushStroke[]) => {
    const context = getContext(canvasRef.current);
    const layers = layersRef.current;
    if (context && layers) cutoutBrushUtils.replay(context, layers, nextStrokes);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageSize) return;

    canvas.width = imageSize.width;
    canvas.height = imageSize.height;
    redraw([]);
  }, [imageSize, redraw]);

  const moveRing = (event: PointerEvent<HTMLElement>) => {
    const ring = ringRef.current;
    const canvas = canvasRef.current;
    if (!ring || !canvas) return;

    const rect = ring.parentElement?.getBoundingClientRect() ?? canvas.getBoundingClientRect();
    ring.style.setProperty('--ring-x', `${event.clientX - rect.left}px`);
    ring.style.setProperty('--ring-y', `${event.clientY - rect.top}px`);
    ring.dataset.visible = 'true';
  };

  const hideRing = () => {
    if (ringRef.current && !activeRef.current) ringRef.current.dataset.visible = 'false';
  };

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    const canvas = canvasRef.current;
    const context = getContext(canvas);
    const layers = layersRef.current;
    if (!canvas || !context || !layers || activeRef.current || isSaving) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    const point = toImagePoint(canvas, event);
    const radius = (brushSize / 2) * getImageScale(canvas);
    const stroke: BrushStroke = { mode, radius, softness: softness / PERCENT, points: [point] };
    activeRef.current = { pointerId: event.pointerId, stroke };
    cutoutBrushUtils.stampAt(context, layers, stroke, point);
    moveRing(event);
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    moveRing(event);
    const active = activeRef.current;
    const canvas = canvasRef.current;
    const context = getContext(canvas);
    const layers = layersRef.current;
    if (!active || active.pointerId !== event.pointerId || !canvas || !context || !layers) return;

    const point = toImagePoint(canvas, event);
    const previous = active.stroke.points[active.stroke.points.length - 1];
    active.stroke.points.push(point);
    cutoutBrushUtils.drawSegment(context, layers, active.stroke, previous, point);
  };

  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
    const active = activeRef.current;
    if (!active || active.pointerId !== event.pointerId) return;

    activeRef.current = null;
    setStrokes((current) => [...current, active.stroke]);
    setRedoStrokes([]);
    if (event.pointerType !== 'mouse') hideRing();
  };

  const cancelStroke = () => {
    if (!activeRef.current) return;

    activeRef.current = null;
    redraw(strokes);
    hideRing();
  };

  const undo = useCallback(() => {
    const last = strokes[strokes.length - 1];
    if (!last) return;

    const nextStrokes = strokes.slice(0, -1);
    setStrokes(nextStrokes);
    setRedoStrokes((current) => [...current, last]);
    redraw(nextStrokes);
  }, [strokes, redraw]);

  const redo = useCallback(() => {
    const next = redoStrokes[redoStrokes.length - 1];
    if (!next) return;

    const nextStrokes = [...strokes, next];
    setRedoStrokes((current) => current.slice(0, -1));
    setStrokes(nextStrokes);
    redraw(nextStrokes);
  }, [strokes, redoStrokes, redraw]);

  const reset = () => {
    setStrokes([]);
    setRedoStrokes([]);
    redraw([]);
  };

  const done = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isSaving) return;
    if (strokes.length === 0) {
      onCancel();
      return;
    }

    setIsSaving(true);
    try {
      const blob = await backgroundRemovalUtils.encodeCutout(canvas);
      onDone(URL.createObjectURL(blob));
    } catch (error) {
      console.error(error);
      setIsSaving(false);
    }
  };

  return {
    canvasRef,
    ringRef,
    loadState,
    imageSize,
    mode,
    brushSize,
    softness,
    isSaving,
    canUndo: strokes.length > 0,
    canRedo: redoStrokes.length > 0,
    setMode,
    setBrushSize,
    setSoftness,
    undo,
    redo,
    reset,
    done,
    startStroke: handlePointerDown,
    continueStroke: handlePointerMove,
    endStroke: handlePointerUp,
    cancelStroke,
    hideRing,
  };
};

export { useCutoutBrush };
