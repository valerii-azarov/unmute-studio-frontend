import { useEffect, useRef } from 'react';
import type { SaveStatus } from '../design/types';

type EditorHostOptions = {
  status: SaveStatus;
  leave: () => Promise<void>;
  onSaveStatusChange: (status: SaveStatus | null) => void;
  onLeaveReady: (leave: (() => Promise<void>) | null) => void;
};

const useEditorHost = ({ status, leave, onSaveStatusChange, onLeaveReady }: EditorHostOptions) => {
  const leaveRef = useRef(leave);

  useEffect(() => {
    leaveRef.current = leave;
  });

  useEffect(() => {
    onLeaveReady(() => leaveRef.current());
    return () => {
      onLeaveReady(null);
    };
  }, [onLeaveReady]);

  useEffect(() => {
    onSaveStatusChange(status);
  }, [status, onSaveStatusChange]);

  useEffect(() => {
    return () => {
      onSaveStatusChange(null);
    };
  }, [onSaveStatusChange]);
};

export { useEditorHost };
