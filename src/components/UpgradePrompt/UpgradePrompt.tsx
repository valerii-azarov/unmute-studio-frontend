import { useUpgradePrompt } from '../../hooks/useUpgradePrompt';
import { UpgradeDialog } from '../UpgradeDialog/UpgradeDialog';

const UpgradePrompt = () => {
  const prompt = useUpgradePrompt();

  if (!prompt.feature || !prompt.requiredPlan) return null;

  return (
    <UpgradeDialog
      feature={prompt.feature}
      plan={prompt.requiredPlan}
      canChoose={prompt.canChoose}
      isChoosing={prompt.isChoosing}
      hasError={prompt.hasError}
      onUpgrade={() => void prompt.upgrade()}
      onClose={prompt.close}
    />
  );
};

export { UpgradePrompt };
