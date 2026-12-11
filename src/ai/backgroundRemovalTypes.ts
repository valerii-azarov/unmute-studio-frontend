type SegmentRequest = {
  id: number;
  input: ImageData;
  photo: ImageData;
};

type SegmentResult = {
  type: 'done';
  id: number;
  pixels: ArrayBuffer;
  width: number;
  height: number;
  hasPerson: boolean;
};

type SegmentFailure = {
  type: 'error';
  id: number;
  message: string;
};

type SegmentResponse = SegmentResult | SegmentFailure;

export type { SegmentRequest, SegmentResponse, SegmentResult };
