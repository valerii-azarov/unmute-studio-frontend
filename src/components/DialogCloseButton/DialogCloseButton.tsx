import { use, type ReactNode } from 'react';
import { DialogContext } from '../../context/dialogContext';

type DialogCloseButtonProps = {
  className: string;
  children: ReactNode;
};

const DialogCloseButton = ({ className, children }: DialogCloseButtonProps) => {
  const close = use(DialogContext);

  return (
    <button type="button" className={className} onClick={close}>
      {children}
    </button>
  );
};

export { DialogCloseButton };
