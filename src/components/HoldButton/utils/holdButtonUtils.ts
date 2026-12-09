type HoldButtonState = 'idle' | 'holding' | 'hint' | 'done';

type HoldFlags = {
  isHolding: boolean;
  isDone: boolean;
  isHinting: boolean;
};

const getState = ({ isHolding, isDone, isHinting }: HoldFlags): HoldButtonState => {
  if (isDone) return 'done';
  if (isHolding) return 'holding';
  return isHinting ? 'hint' : 'idle';
};

const holdButtonUtils = {
  getState,
};

export { holdButtonUtils };
