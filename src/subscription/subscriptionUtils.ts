import { ui } from '../content/ui';

type PlanLabelInput = {
  isLoading: boolean;
  isGifted: boolean;
};

const getPlanLabel = ({ isLoading, isGifted }: PlanLabelInput) => {
  if (isLoading) return ui.subscription.planLoading;
  return isGifted ? ui.subscription.planGift : ui.subscription.planBeta;
};

const subscriptionUtils = {
  getPlanLabel,
};

export { subscriptionUtils };
