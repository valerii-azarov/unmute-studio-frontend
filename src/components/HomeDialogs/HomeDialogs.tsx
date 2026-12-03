import type { Format, TemplateId } from '../../content/types';
import { ui } from '../../content/ui';
import type { HomeDialog } from '../../hooks/useHomeActions';
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog';
import { NewDesignDialog } from '../NewDesignDialog/NewDesignDialog';
import { RenameDialog } from '../RenameDialog/RenameDialog';

type HomeDialogsProps = {
  dialog: HomeDialog | null;
  error: string | null;
  isWorking: boolean;
  onCreate: (options: { template: TemplateId; format: Format }) => void;
  onRename: (title: string) => void;
  onRemove: () => void;
  onClose: () => void;
};

const HomeDialogs = ({ dialog, error, isWorking, onCreate, onRename, onRemove, onClose }: HomeDialogsProps) => {
  if (dialog?.kind === 'create') {
    return (
      <NewDesignDialog
        initialTemplate={dialog.template}
        origin={dialog.origin}
        error={error}
        isCreating={isWorking}
        onCreate={onCreate}
        onClose={onClose}
      />
    );
  }
  if (dialog?.kind === 'rename') {
    return (
      <RenameDialog
        title={dialog.design.title}
        error={error}
        isSaving={isWorking}
        onSave={onRename}
        onClose={onClose}
      />
    );
  }
  if (dialog?.kind === 'remove') {
    return (
      <ConfirmDialog
        title={ui.home.removeDialog.title}
        text={ui.home.removeDialog.text}
        confirmLabel={ui.home.removeDialog.confirm}
        cancelLabel={ui.home.cancel}
        onConfirm={onRemove}
        onCancel={onClose}
      />
    );
  }
  return null;
};

export { HomeDialogs };
