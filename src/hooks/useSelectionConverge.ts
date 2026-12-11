import Konva from 'konva';
import { useEffect, type RefObject } from 'react';
import { deviceUtils } from '../transitions/deviceUtils';

const CONVERGE_PX = 26;
const DURATION_S = 0.34;

type SelectionConvergeInput = {
  transformerRef: RefObject<Konva.Transformer | null>;
  nodeIds: string[];
  padding: number;
};

const useSelectionConverge = ({ transformerRef, nodeIds, padding }: SelectionConvergeInput) => {
  const nodeKey = nodeIds.join(' ');

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer || !nodeKey || deviceUtils.prefersReducedMotion()) return;

    transformer.padding(padding + CONVERGE_PX);
    transformer.opacity(0);
    transformer.forceUpdate();
    const tween = new Konva.Tween({
      node: transformer,
      padding,
      opacity: 1,
      duration: DURATION_S,
      easing: Konva.Easings.StrongEaseOut,
      onUpdate: () => transformer.forceUpdate(),
    });
    tween.play();
    return () => {
      tween.destroy();
      transformer.padding(padding);
      transformer.opacity(1);
    };
  }, [transformerRef, nodeKey, padding]);
};

export { useSelectionConverge };
