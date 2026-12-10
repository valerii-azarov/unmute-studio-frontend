import type Konva from 'konva';
import { useEffect, type RefObject } from 'react';
import type { DesignDocument } from '../design/types';

type TransformerAttachOptions = {
  transformerRef: RefObject<Konva.Transformer | null>;
  stageRef: RefObject<Konva.Stage | null>;
  nodeIds: string[];
  document: DesignDocument;
  scale: number;
};

const useTransformerAttach = ({ transformerRef, stageRef, nodeIds, document, scale }: TransformerAttachOptions) => {
  const nodeKey = nodeIds.join(' ');

  useEffect(() => {
    const transformer = transformerRef.current;
    const stage = stageRef.current;
    if (!transformer || !stage) return;

    const nodes = nodeKey ? nodeKey.split(' ').flatMap((id) => stage.findOne(`#${id}`) ?? []) : [];
    transformer.nodes(nodes);
    transformer.getLayer()?.batchDraw();
  }, [transformerRef, stageRef, nodeKey, document, scale]);
};

export { useTransformerAttach };
