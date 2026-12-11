import { useState } from 'react';
import { faceDetectionUtils } from '../ai/faceDetectionUtils';
import { faceFramingUtils } from '../ai/faceFramingUtils';
import { imageNodeUtils } from '../canvas/ImageNode/utils/imageNodeUtils';
import type { ElementPatch, ImageElement } from '../design/types';

type FaceFramingStatus = 'idle' | 'working' | 'alreadyFramed' | 'noFace' | 'failed';

type Framing = ReturnType<typeof faceFramingUtils.getFraming>;

type FaceFramingInput = {
  element: ImageElement;
  onChange: (patch: ElementPatch) => void;
};

const SAME_FOCUS = 0.5;
const SAME_ZOOM = 0.02;

const isSameFraming = (element: ImageElement, framing: Framing) => {
  const focus = imageNodeUtils.getFocus(element);
  return (
    Math.abs(focus.x - framing.focusX) < SAME_FOCUS &&
    Math.abs(focus.y - framing.focusY) < SAME_FOCUS &&
    Math.abs(focus.zoom - framing.zoom) < SAME_ZOOM
  );
};

const useFaceFraming = ({ element, onChange }: FaceFramingInput) => {
  const [status, setStatus] = useState<FaceFramingStatus>('idle');
  const isBusy = status === 'working';

  const frame = async () => {
    if (isBusy) return;

    setStatus('working');
    try {
      const { faces, size } = await faceDetectionUtils.detect(element.originalSrc ?? element.src);
      if (faces.length === 0) {
        setStatus('noFace');
        return;
      }

      const box = { width: element.width, height: element.height };
      const framing = faceFramingUtils.getFraming({ faces, image: size, box });
      if (isSameFraming(element, framing)) {
        setStatus('alreadyFramed');
        return;
      }

      onChange(framing);
      setStatus('idle');
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  };

  return { status, isBusy, frame };
};

export type { FaceFramingStatus };
export { useFaceFraming };
