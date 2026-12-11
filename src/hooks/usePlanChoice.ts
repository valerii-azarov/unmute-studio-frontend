import { useState } from 'react';
import type { PlanId } from '../subscription/planTypes';

type PlanChoiceInput = {
  canChoose: boolean;
  choosePlan: (plan: PlanId) => Promise<void>;
};

const usePlanChoice = ({ canChoose, choosePlan }: PlanChoiceInput) => {
  const [pendingPlan, setPendingPlan] = useState<PlanId | null>(null);
  const [hasError, setHasError] = useState(false);

  const choose = async (plan: PlanId) => {
    if (!canChoose || pendingPlan) return;

    setPendingPlan(plan);
    setHasError(false);
    try {
      await choosePlan(plan);
    } catch (error) {
      console.error(error);
      setHasError(true);
    } finally {
      setPendingPlan(null);
    }
  };

  return { pendingPlan, hasError, choose };
};

export { usePlanChoice };
