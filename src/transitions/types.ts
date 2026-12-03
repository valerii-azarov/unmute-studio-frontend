type DesignTransition = {
  cardId: string;
  duration: number;
  isLowEnd: boolean;
  apply: () => void;
  prepare: () => Promise<unknown>;
};

export type { DesignTransition };
