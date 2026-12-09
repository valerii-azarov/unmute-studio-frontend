import Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { Box } from 'konva/lib/shapes/Transformer';
import { useEffect, useRef, type RefObject } from 'react';
import { Group, Layer, Rect, Stage, Transformer } from 'react-konva';
import { ElementNode } from '../../canvas/ElementNode/ElementNode';
import { elementNodeUtils } from '../../canvas/ElementNode/utils/elementNodeUtils';
import { layoutConfig } from '../../config/layoutConfig';
import { FORMATS } from '../../content/formats';
import { designTokens } from '../../design/designTokens';
import { useDesign } from '../../hooks/useDesign';
import { useScaleToFit } from '../../hooks/useScaleToFit';
import { guideUtils, type ActiveGuides, type GuideTargets } from '../../utils/guideUtils';
import { TextEditOverlay } from '../TextEditOverlay/TextEditOverlay';
import styles from './DesignStage.module.scss';

const IS_TOUCH = typeof window !== 'undefined' && window.matchMedia(layoutConfig.coarsePointerQuery).matches;
const ANCHOR_SIZE = IS_TOUCH ? 22 : 11;
const MIN_BOX = 12;
const ROTATION_SNAPS = [0, 90, 180, 270];
const TRANSFORMER_PADDING = IS_TOUCH ? 4 : 2;
const GUIDE_STROKE = 1;
const GUIDE_DASH = [6, 4];
const ROTATION_SNAP_TOLERANCE = 4;
const ROTATE_ANCHOR_OFFSET = IS_TOUCH ? 36 : 28;
const ANCHOR_STROKE_WIDTH = 2;
const BORDER_STROKE_WIDTH = 1.5;

const createGuideLine = (points: number[], scale: number) => {
  return new Konva.Line({
    points,
    stroke: designTokens.PALETTES.dark.lime,
    strokeWidth: GUIDE_STROKE / scale,
    dash: GUIDE_DASH.map((length) => length / scale),
    listening: false,
  });
};

const keepMinimumBox = (oldBox: Box, newBox: Box) => {
  return Math.abs(newBox.width) < MIN_BOX || Math.abs(newBox.height) < MIN_BOX ? oldBox : newBox;
};

type DesignStageProps = {
  stageRef: RefObject<Konva.Stage | null>;
  isCompact?: boolean;
};

const DesignStage = ({ stageRef, isCompact = false }: DesignStageProps) => {
  const { document, selectedId, selected, editingId, select, setEditingId, updateElement } = useDesign();
  const boxRef = useRef<HTMLDivElement>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const guidesRef = useRef<Konva.Group>(null);
  const targetsRef = useRef<GuideTargets | null>(null);
  const { width, height } = FORMATS[document.format];
  const scale = useScaleToFit(boxRef, width, height);
  const palette = designTokens.PALETTES[document.theme];
  const editing = selected?.type === 'text' && editingId === selected.id ? selected : null;

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) return;

    const canAttach = selectedId && !editingId && !selected?.hidden;
    const node = canAttach ? stageRef.current?.findOne(`#${selectedId}`) : null;
    transformer.nodes(node ? [node] : []);
    transformer.getLayer()?.batchDraw();
  }, [selectedId, selected, editingId, document, stageRef, scale]);

  const handlePointerDown = (event: KonvaEventObject<PointerEvent>) => {
    if (editingId && window.document.activeElement instanceof HTMLElement) window.document.activeElement.blur();
    const target = event.target;
    if (target.findAncestor('Transformer', true)) return;

    const elementNode = target.findAncestor('.element', true);
    select(elementNode ? elementNode.id() : null);
  };

  const drawGuides = (guides: ActiveGuides | null) => {
    const group = guidesRef.current;
    if (!group) return;

    group.destroyChildren();
    guides?.vertical.forEach((x) => group.add(createGuideLine([x, 0, x, height], scale)));
    guides?.horizontal.forEach((y) => group.add(createGuideLine([0, y, width, y], scale)));
    group.getLayer()?.batchDraw();
  };

  const prepareTargets = (id: string) => {
    const stage = stageRef.current;
    targetsRef.current = stage ? guideUtils.collectTargets(stage, document.format, id) : null;
  };

  const clearGuides = () => {
    targetsRef.current = null;
    drawGuides(null);
  };

  const handleDragStart = (event: KonvaEventObject<DragEvent>) => {
    if (event.target.hasName('element')) prepareTargets(event.target.id());
  };

  const handleDragMove = (event: KonvaEventObject<DragEvent>) => {
    const node = event.target;
    const targets = targetsRef.current;
    if (!node.hasName('element') || !targets) return;
    if (event.evt?.altKey) {
      drawGuides(null);
      return;
    }
    const layer = node.getLayer();
    if (!layer) return;

    const box = node.getClientRect({ relativeTo: layer });
    const threshold = guideUtils.getThreshold(scale);
    const snapX = guideUtils.findSnap(guideUtils.getEdgesX(box), targets.vertical, threshold);
    const snapY = guideUtils.findSnap(guideUtils.getEdgesY(box), targets.horizontal, threshold);
    if (snapX) node.x(node.x() + snapX.delta);
    if (snapY) node.y(node.y() + snapY.delta);
    drawGuides({ vertical: snapX ? [snapX.line] : [], horizontal: snapY ? [snapY.line] : [] });
  };

  const snapAnchor = (_previous: Konva.Vector2d, position: Konva.Vector2d, event?: MouseEvent) => {
    const targets = targetsRef.current;
    const anchor = transformerRef.current?.getActiveAnchor() ?? '';
    const hasRotation = anchor === 'rotater' || guideUtils.isRotated(selected?.rotation ?? 0);
    if (!targets || hasRotation || event?.altKey) {
      drawGuides(null);
      return position;
    }
    const threshold = guideUtils.getThreshold(scale);
    const verticalTargets = guideUtils.movesX(anchor) ? targets.vertical : [];
    const horizontalTargets = guideUtils.movesY(anchor) ? targets.horizontal : [];
    const x = guideUtils.snapValue(position.x / scale, verticalTargets, threshold);
    const y = guideUtils.snapValue(position.y / scale, horizontalTargets, threshold);
    drawGuides({ vertical: x.lines, horizontal: y.lines });
    return { x: x.value * scale, y: y.value * scale };
  };

  const handleStartEditing = (id: string) => {
    select(id);
    setEditingId(id);
  };

  const handleTextCommit = (text: string) => {
    if (editing && text !== editing.text) updateElement(editing.id, { text });
    setEditingId(null);
  };

  return (
    <div className={styles.stage}>
      <div
        ref={boxRef}
        className={isCompact ? styles.boxCompact : styles.box}
        style={{ '--ratio': `${width} / ${height}` }}
      >
        <div className={styles.frame} style={{ width: width * scale, height: height * scale }} data-vt-stage>
          {scale > 0 && (
            <Stage
              ref={stageRef}
              className={styles.konva}
              width={width * scale}
              height={height * scale}
              scaleX={scale}
              scaleY={scale}
              onPointerDown={handlePointerDown}
              onDragStart={handleDragStart}
              onDragMove={handleDragMove}
              onDragEnd={clearGuides}
            >
              <Layer>
                <Rect name="background" width={width} height={height} fill={palette[document.background]} />
                {document.elements.map((element) => {
                  return (
                    <ElementNode
                      key={element.id}
                      element={element}
                      palette={palette}
                      isEditing={element.id === editing?.id}
                      onChange={updateElement}
                      onStartEditing={handleStartEditing}
                    />
                  );
                })}
              </Layer>
              <Layer name="ui">
                <Group ref={guidesRef} listening={false} />
                <Transformer
                  ref={transformerRef}
                  enabledAnchors={selected && !selected.locked ? elementNodeUtils.getAnchors(selected) : []}
                  rotateEnabled={!selected?.locked}
                  keepRatio={selected ? elementNodeUtils.keepsRatio(selected) : true}
                  flipEnabled={false}
                  rotationSnaps={ROTATION_SNAPS}
                  rotationSnapTolerance={ROTATION_SNAP_TOLERANCE}
                  rotateAnchorOffset={ROTATE_ANCHOR_OFFSET}
                  anchorSize={ANCHOR_SIZE}
                  anchorCornerRadius={ANCHOR_SIZE / 2}
                  anchorStroke={designTokens.PALETTES.dark.lime}
                  anchorFill={designTokens.PALETTES.dark.bg}
                  anchorStrokeWidth={ANCHOR_STROKE_WIDTH}
                  borderStroke={designTokens.PALETTES.dark.lime}
                  borderStrokeWidth={BORDER_STROKE_WIDTH}
                  padding={TRANSFORMER_PADDING}
                  anchorDragBoundFunc={snapAnchor}
                  onTransformStart={() => selectedId && prepareTargets(selectedId)}
                  onTransformEnd={clearGuides}
                  ignoreStroke
                  boundBoxFunc={keepMinimumBox}
                />
              </Layer>
            </Stage>
          )}
          {editing && scale > 0 && (
            <TextEditOverlay
              key={editing.id}
              element={editing}
              palette={palette}
              width={width}
              height={height}
              scale={scale}
              onCommit={handleTextCommit}
            />
          )}
        </div>
      </div>
      <p className={styles.size}>
        {width}×{height}
      </p>
    </div>
  );
};

export { DesignStage };
