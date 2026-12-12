import type Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { Box } from 'konva/lib/shapes/Transformer';
import type { ElementPatch } from '../../design/types';
import { useRef, type RefObject } from 'react';
import { Group, Layer, Rect, Stage, Transformer } from 'react-konva';
import { ElementNode } from '../../canvas/ElementNode/ElementNode';
import { GradientNode } from '../../canvas/GradientNode/GradientNode';
import { PatternNode } from '../../canvas/PatternNode/PatternNode';
import { personFrontUtils } from '../../design/personFrontUtils';
import { elementNodeUtils } from '../../canvas/ElementNode/utils/elementNodeUtils';
import { layoutConfig } from '../../config/layoutConfig';
import { FORMATS } from '../../content/formats';
import { designTokens } from '../../design/designTokens';
import { pageUtils } from '../../design/pageUtils';
import { useDesign } from '../../hooks/useDesign';
import { useCanvasGestures } from '../../hooks/useCanvasGestures';
import { useCanvasView } from '../../hooks/useCanvasView';
import { useSelectionConverge } from '../../hooks/useSelectionConverge';
import type { FocusPatch } from '../../hooks/useFramingDrag';
import { usePhotoDrop } from '../../hooks/usePhotoDrop';
import { usePageThumbnails } from '../../hooks/usePageThumbnails';
import { useStableCallback } from '../../hooks/useStableCallback';
import { useStageFileDrop } from '../../hooks/useStageFileDrop';
import { useStageGuides } from '../../hooks/useStageGuides';
import { useStageSelection } from '../../hooks/useStageSelection';
import { useTransformerAttach } from '../../hooks/useTransformerAttach';
import { useZoomShortcuts } from '../../hooks/useZoomShortcuts';
import { HudTelemetry } from '../HudTelemetry/HudTelemetry';
import { PageStrip } from '../PageStrip/PageStrip';
import { designStageUtils } from './utils/designStageUtils';
import { TextEditOverlay } from '../TextEditOverlay/TextEditOverlay';
import { ZoomControl } from '../ZoomControl/ZoomControl';
import styles from './DesignStage.module.scss';

const IS_TOUCH = typeof window !== 'undefined' && window.matchMedia(layoutConfig.coarsePointerQuery).matches;
const ANCHOR_SIZE = IS_TOUCH ? 18 : 9;
const SELECTION_PADDING = IS_TOUCH ? 4 : 2;
const MIN_BOX = 12;
const DRAG_DISTANCE = IS_TOUCH ? 6 : 3;
const MULTI_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const MARQUEE_STYLE = {
  fill: designTokens.PALETTES.dark.lime,
  opacity: 0.12,
  stroke: designTokens.PALETTES.dark.lime,
  strokeScaleEnabled: false,
  strokeWidth: 1,
  visible: false,
  listening: false,
};

const DROP_HIGHLIGHT_STYLE = {
  stroke: designTokens.PALETTES.dark.lime,
  strokeWidth: 3,
  strokeScaleEnabled: false,
  dash: [10, 6],
  visible: false,
  listening: false,
};

const TRANSFORMER_STYLE = {
  flipEnabled: false,
  ignoreStroke: true,
  rotationSnaps: [0, 90, 180, 270],
  rotationSnapTolerance: 4,
  rotateAnchorOffset: IS_TOUCH ? 36 : 28,
  anchorSize: ANCHOR_SIZE,
  anchorCornerRadius: 0,
  anchorStroke: designTokens.PALETTES.dark.bg,
  anchorFill: designTokens.PALETTES.dark.lime,
  anchorStrokeWidth: 1,
  borderStroke: designTokens.PALETTES.dark.lime,
  borderStrokeWidth: 1,
  padding: SELECTION_PADDING,
  anchorStyleFunc: (anchor: Konva.Rect) => {
    if (anchor.hasName('rotater')) anchor.cornerRadius(ANCHOR_SIZE / 2);
  },
};

const keepMinimumBox = (oldBox: Box, newBox: Box) => {
  return Math.abs(newBox.width) < MIN_BOX || Math.abs(newBox.height) < MIN_BOX ? oldBox : newBox;
};

const getSelectionRect = (stage: Konva.Stage | null, ids: string[]) => {
  const rects = stage ? ids.flatMap((id) => stage.findOne(`#${id}`)?.getClientRect({ relativeTo: stage }) ?? []) : [];
  if (rects.length === 0) return null;

  const left = Math.min(...rects.map((rect) => rect.x));
  const top = Math.min(...rects.map((rect) => rect.y));
  const right = Math.max(...rects.map((rect) => rect.x + rect.width));
  const bottom = Math.max(...rects.map((rect) => rect.y + rect.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
};

type DesignStageProps = {
  stageRef: RefObject<Konva.Stage | null>;
  onDownloadPage: () => void;
};

const DesignStage = ({ stageRef, onDownloadPage }: DesignStageProps) => {
  const { document, selectedIds, selection, selected, editingId, setEditingId, updateElement } = useDesign();
  const { selectOnly, framingId, endCoalesce, pageIndex, pageOffset, pageCount } = useDesign();
  const boxRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const gestureRef = useRef(0);
  const isDraggingRef = useRef(false);
  const { width, height } = FORMATS[document.format];
  const canvasView = useCanvasView({ boxRef, areaRef, page: { width, height } });
  const { view, box, area } = canvasView;
  const scale = view.scale;
  const gridStyle = designStageUtils.getGridStyle(view);
  const pageStyle = { left: view.x, top: view.y, width: width * scale, height: height * scale };
  const controlStyle = { right: box.width - area.x - area.width, bottom: box.height - area.y - area.height };
  const palette = designTokens.getPalette(document);
  const editing = selected?.type === 'text' && editingId === selected.id ? selected : null;
  const editingOnPage = editing ? { ...editing, x: editing.x - pageOffset } : null;
  const isMultiple = selection.length > 1;
  const isLocked = selection.some((element) => element.locked);
  const singleAnchors = selected ? elementNodeUtils.getAnchors(selected) : [];
  const anchors = isLocked ? [] : isMultiple ? MULTI_ANCHORS : singleAnchors;
  const keepRatio = selected ? elementNodeUtils.keepsRatio(selected) : true;
  const attachedIds =
    editingId || framingId ? [] : selection.filter((element) => !element.hidden).map((element) => element.id);
  const stageSelection = useStageSelection({ stageRef, scale });
  const guides = useStageGuides({
    stageRef,
    transformerRef,
    format: document.format,
    width,
    height,
    scale,
    rotation: selected?.rotation ?? 0,
    selectedIds,
  });

  const frontElements = document.elements.filter(personFrontUtils.hasFront);
  const thumbnails = usePageThumbnails({ stageRef, document, pageCount });
  const photoDrop = usePhotoDrop({ stageRef });
  const fileDrop = useStageFileDrop({ stageRef, photoDrop });

  const handleZoomToSelection = () => {
    const rect = getSelectionRect(stageRef.current, attachedIds);
    if (rect) canvasView.fitRect(rect);
  };

  const gestures = useCanvasGestures({ boxRef, stageRef, canvasView, onGestureStart: stageSelection.cancel });
  const cursorClassName = gestures.isPanning ? styles.panning : gestures.isSpaceDown ? styles.grab : '';
  const boxClassName = `${styles.box} ${cursorClassName}`;

  useZoomShortcuts({ canvasView, onZoomToSelection: handleZoomToSelection });
  useTransformerAttach({ transformerRef, stageRef, nodeIds: attachedIds, document, scale });
  useSelectionConverge({ transformerRef, nodeIds: attachedIds, padding: SELECTION_PADDING });

  const startGesture = () => {
    gestureRef.current += 1;
  };

  const handleDragStart: typeof guides.handleDragStart = (event) => {
    stageSelection.cancelLongPress();
    if (event.target.hasName('element') && !isDraggingRef.current) {
      isDraggingRef.current = true;
      startGesture();
    }
    guides.handleDragStart(event);
    photoDrop.handleDragStart(event);
  };

  const handleDragMove: typeof guides.handleDragMove = (event) => {
    guides.handleDragMove(event);
    photoDrop.handleDragMove();
    personFrontUtils.syncFronts(stageRef.current);
  };

  const handleDragEnd = (event: KonvaEventObject<DragEvent>) => {
    isDraggingRef.current = false;
    guides.clearGuides();
    photoDrop.handleDragEnd(event, `gesture:${gestureRef.current}`);
  };

  const handleTransformStart = () => {
    startGesture();
    guides.prepareTargets(selectedIds);
  };

  const handleElementChange = useStableCallback((id: string, patch: ElementPatch) => {
    updateElement(id, patch, { coalesceKey: `gesture:${gestureRef.current}` });
  });

  const handleFocusChange = useStableCallback((id: string, patch: FocusPatch) => {
    updateElement(id, patch, { coalesceKey: `framing:${id}` });
  });

  const handleStartEditing = useStableCallback((id: string) => {
    const element = document.elements.find((candidate) => candidate.id === id);
    const isGroupSelected = Boolean(element?.groupId) && selection.length > 1 && selectedIds.includes(id);
    if (isGroupSelected) return selectOnly(id);
    if (!element || !elementNodeUtils.canStartEditing(element)) return;

    selectOnly(id);
    setEditingId(id);
  });

  const handleTextCommit = (text: string) => {
    if (editing && text !== editing.text) updateElement(editing.id, { text });
    setEditingId(null);
  };

  return (
    <div className={styles.stage}>
      <div
        ref={boxRef}
        className={boxClassName}
        style={gridStyle}
        data-vt-viewport
        onDragOver={fileDrop.handleDragOver}
        onDragLeave={fileDrop.handleDragLeave}
        onDrop={fileDrop.handleDrop}
      >
        <div ref={pageRef} className={styles.page} style={pageStyle} data-vt-stage />
        {scale > 0 && (
          <Stage
            ref={stageRef}
            className={styles.konva}
            width={box.width}
            height={box.height}
            x={view.x}
            y={view.y}
            scaleX={scale}
            scaleY={scale}
            dragDistance={DRAG_DISTANCE}
            onPointerDown={stageSelection.handlePointerDown}
            onPointerUp={stageSelection.cancelLongPress}
            onClick={stageSelection.handleClick}
            onTap={stageSelection.handleClick}
            onDragStart={handleDragStart}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}
          >
            <Layer x={-pageOffset} clipX={pageOffset} clipY={0} clipWidth={width} clipHeight={height}>
              <Rect name="background" width={width * pageCount} height={height} fill={palette[document.background]} />
              {document.backgroundGradient && (
                <GradientNode
                  gradient={document.backgroundGradient}
                  from={palette[document.background]}
                  to={palette[document.backgroundGradient.to]}
                  width={width}
                  height={height}
                  pageCount={pageCount}
                />
              )}
              {document.backgroundPattern && (
                <PatternNode
                  pattern={document.backgroundPattern}
                  color={palette[document.backgroundPattern.color]}
                  width={width * pageCount}
                  height={height}
                />
              )}
              {document.elements.map((element) => {
                return (
                  <Group
                    key={element.id}
                    name={pageUtils.getNodeNames(element, document)}
                    visible={pageUtils.isOnPage(element, pageIndex, document)}
                    {...pageUtils.getClip(element, document)}
                  >
                    <ElementNode
                      element={element}
                      palette={palette}
                      isEditing={element.id === editing?.id}
                      isFraming={element.id === framingId}
                      onChange={handleElementChange}
                      onFocusChange={handleFocusChange}
                      onFocusEnd={endCoalesce}
                      onStartEditing={handleStartEditing}
                    />
                  </Group>
                );
              })}
              {frontElements.map((element) => (
                <Group
                  key={`${element.id}-front`}
                  listening={false}
                  visible={pageUtils.isOnPage(element, pageIndex, document)}
                  {...pageUtils.getClip(element, document)}
                >
                  <ElementNode
                    element={element}
                    palette={palette}
                    isEditing={false}
                    isFraming={false}
                    isFront
                    onChange={handleElementChange}
                    onFocusChange={handleFocusChange}
                    onFocusEnd={endCoalesce}
                    onStartEditing={handleStartEditing}
                  />
                </Group>
              ))}
            </Layer>
            <Layer name="ui">
              <Group ref={guides.guidesRef} listening={false} />
              <Rect ref={stageSelection.marqueeRef} {...MARQUEE_STYLE} />
              <Rect ref={photoDrop.highlightRef} {...DROP_HIGHLIGHT_STYLE} />
              <Transformer
                {...TRANSFORMER_STYLE}
                ref={transformerRef}
                enabledAnchors={anchors}
                rotateEnabled={!isLocked}
                keepRatio={keepRatio}
                anchorDragBoundFunc={guides.snapAnchor}
                onTransformStart={handleTransformStart}
                onTransform={() => personFrontUtils.syncFronts(stageRef.current)}
                onTransformEnd={guides.clearGuides}
                boundBoxFunc={keepMinimumBox}
              />
            </Layer>
          </Stage>
        )}
        {editingOnPage && scale > 0 && (
          <div className={styles.overlay} style={pageStyle}>
            <TextEditOverlay
              key={editingOnPage.id}
              element={editingOnPage}
              palette={palette}
              width={width}
              height={height}
              scale={scale}
              onCommit={handleTextCommit}
            />
          </div>
        )}
      </div>
      <HudTelemetry
        viewportRef={boxRef}
        pageRef={pageRef}
        selection={selection}
        pageIndex={pageIndex}
        pageCount={pageCount}
        pageOffset={pageOffset}
        width={width}
        height={height}
        scale={scale}
      />
      <div ref={areaRef} className={styles.area} />
      <div className={styles.strip}>
        <PageStrip thumbnails={thumbnails} onDownloadPage={onDownloadPage} />
      </div>
      <ZoomControl
        style={controlStyle}
        canvasView={canvasView}
        gridCell={designStageUtils.getGridCell(scale)}
        hasSelection={attachedIds.length > 0}
        onZoomToSelection={handleZoomToSelection}
      />
    </div>
  );
};

export { DesignStage };
