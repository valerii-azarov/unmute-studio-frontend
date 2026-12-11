type SegmentRequest = {
  id: number;
  image: ImageData;
};

type SegmentResult = {
  type: 'done';
  id: number;
  alpha: ArrayBuffer;
  width: number;
  height: number;
};

type SegmentFailure = {
  type: 'error';
  id: number;
  message: string;
};

type SegmentResponse = SegmentResult | SegmentFailure;

export type { SegmentRequest, SegmentResponse, SegmentResult };
