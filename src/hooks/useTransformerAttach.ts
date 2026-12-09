import type Konva from 'konva';
import { useEffect, type RefObject } from 'react';
import type { DesignDocument } from '../design/types';

type TransformerAttachOptions = {
  transformerRef: RefObject<Konva.Transformer | null>;
  stageRef: RefObject<Konva.Stage | null>;
  nodeId: string | null;
  document: DesignDocument;
  scale: number;
};

const useTransformerAttach = ({ transformerRef, stageRef, nodeId, document, scale }: TransformerAttachOptions) => {
  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) return;

    const node = nodeId ? stageRef.current?.findOne(`#${nodeId}`) : null;
    transformer.nodes(node ? [node] : []);
    transformer.getLayer()?.batchDraw();
  }, [transformerRef, stageRef, nodeId, document, scale]);
};

export { useTransformerAttach };
