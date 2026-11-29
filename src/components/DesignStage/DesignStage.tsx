import type Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useEffect, useRef, type RefObject } from 'react';
import { Layer, Rect, Stage, Transformer } from 'react-konva';
import { ElementNode } from '../../canvas/ElementNode/ElementNode';
import { elementNodeUtils } from '../../canvas/ElementNode/utils/elementNodeUtils';
import { FORMATS } from '../../content/formats';
import { designTokens } from '../../design/designTokens';
import { useDesign } from '../../hooks/useDesign';
import { useScaleToFit } from '../../hooks/useScaleToFit';
import { TextEditOverlay } from '../TextEditOverlay/TextEditOverlay';
import styles from './DesignStage.module.scss';

const IS_TOUCH = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
const ANCHOR_SIZE = IS_TOUCH ? 22 : 11;
const MIN_BOX = 12;
const ROTATION_SNAPS = [0, 90, 180, 270];

type DesignStageProps = {
  stageRef: RefObject<Konva.Stage | null>;
  isCompact?: boolean;
};

const DesignStage = ({ stageRef, isCompact = false }: DesignStageProps) => {
  const { document, selectedId, selected, editingId, select, setEditingId, updateElement } = useDesign();
  const boxRef = useRef<HTMLDivElement>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const { width, height } = FORMATS[document.format];
  const scale = useScaleToFit(boxRef, width, height);
  const palette = designTokens.PALETTES[document.theme];
  const editing = selected?.type === 'text' && editingId === selected.id ? selected : null;

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) return;
    const node = selectedId && !editingId ? stageRef.current?.findOne(`#${selectedId}`) : null;
    transformer.nodes(node ? [node] : []);
    transformer.getLayer()?.batchDraw();
  }, [selectedId, editingId, document, stageRef, scale]);

  const handlePointerDown = (event: KonvaEventObject<PointerEvent>) => {
    if (editingId && window.document.activeElement instanceof HTMLElement) window.document.activeElement.blur();
    const target = event.target;
    if (target.findAncestor('Transformer', true)) return;
    const elementNode = target.findAncestor('.element', true);
    select(elementNode ? elementNode.id() : null);
  };

  const startEditing = (id: string) => {
    select(id);
    setEditingId(id);
  };

  const commitText = (text: string) => {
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
        <div className={styles.frame} style={{ width: width * scale, height: height * scale }}>
          {scale > 0 && (
            <Stage
              ref={stageRef}
              className={styles.konva}
              width={width * scale}
              height={height * scale}
              scaleX={scale}
              scaleY={scale}
              onPointerDown={handlePointerDown}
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
                      onStartEditing={startEditing}
                    />
                  );
                })}
              </Layer>
              <Layer name="ui">
                <Transformer
                  ref={transformerRef}
                  enabledAnchors={selected ? elementNodeUtils.getAnchors(selected) : []}
                  keepRatio={selected ? elementNodeUtils.keepsRatio(selected) : true}
                  flipEnabled={false}
                  rotationSnaps={ROTATION_SNAPS}
                  rotationSnapTolerance={4}
                  rotateAnchorOffset={IS_TOUCH ? 36 : 28}
                  anchorSize={ANCHOR_SIZE}
                  anchorCornerRadius={ANCHOR_SIZE / 2}
                  anchorStroke={designTokens.PALETTES.dark.lime}
                  anchorFill={designTokens.PALETTES.dark.bg}
                  anchorStrokeWidth={2}
                  borderStroke={designTokens.PALETTES.dark.lime}
                  borderStrokeWidth={1.5}
                  padding={IS_TOUCH ? 4 : 2}
                  ignoreStroke
                  boundBoxFunc={(oldBox, newBox) => {
                    return Math.abs(newBox.width) < MIN_BOX || Math.abs(newBox.height) < MIN_BOX ? oldBox : newBox;
                  }}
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
              onCommit={commitText}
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
