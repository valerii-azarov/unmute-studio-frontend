import { useState } from 'react';
import { storageUtils } from '../utils/storageUtils';

const ACCOUNT_KEY = 'unmute-studio:preview-account';
const MAX_LENGTH = 30;

const usePreviewAccount = () => {
  const [account, setAccount] = useState(() => storageUtils.readItem(localStorage, ACCOUNT_KEY) ?? '');

  const changeAccount = (value: string) => {
    const next = value.replace(/\s/g, '').slice(0, MAX_LENGTH);
    storageUtils.writeItem(localStorage, ACCOUNT_KEY, next);
    setAccount(next);
  };

  return { account, changeAccount, maxLength: MAX_LENGTH };
};

export { usePreviewAccount };
