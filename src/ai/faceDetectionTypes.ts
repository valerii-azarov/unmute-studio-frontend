type Face = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  score: number;
};

type FaceRequest = {
  id: number;
  input: ImageData;
};

type FaceResult = {
  type: 'done';
  id: number;
  faces: Face[];
};

type FaceFailure = {
  type: 'error';
  id: number;
  message: string;
};

type FaceResponse = FaceResult | FaceFailure;

export type { Face, FaceRequest, FaceResponse };
