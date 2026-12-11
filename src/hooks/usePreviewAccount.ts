import { useState } from 'react';
import { storageUtils } from '../utils/storageUtils';

const ACCOUNT_KEY = 'unmute-studio:preview-account';
const AVATAR_KEY = 'unmute-studio:preview-avatar';
const THEME_KEY = 'unmute-studio:preview-theme';
const MAX_LENGTH = 30;

type PreviewTheme = 'dark' | 'light';

const readTheme = (): PreviewTheme => (storageUtils.readItem(localStorage, THEME_KEY) === 'light' ? 'light' : 'dark');

const usePreviewAccount = () => {
  const [account, setAccount] = useState(() => storageUtils.readItem(localStorage, ACCOUNT_KEY) ?? '');
  const [avatar, setAvatar] = useState(() => storageUtils.readItem(localStorage, AVATAR_KEY));
  const [theme, setTheme] = useState<PreviewTheme>(readTheme);

  const changeAccount = (value: string) => {
    const next = value.replace(/\s/g, '').slice(0, MAX_LENGTH);
    storageUtils.writeItem(localStorage, ACCOUNT_KEY, next);
    setAccount(next);
  };

  const changeAvatar = (next: string | null) => {
    if (next) storageUtils.writeItem(localStorage, AVATAR_KEY, next);
    else storageUtils.removeItem(localStorage, AVATAR_KEY);
    setAvatar(next);
  };

  const changeTheme = (next: PreviewTheme) => {
    storageUtils.writeItem(localStorage, THEME_KEY, next);
    setTheme(next);
  };

  return { account, avatar, theme, changeAccount, changeAvatar, changeTheme, maxLength: MAX_LENGTH };
};

export { usePreviewAccount, type PreviewTheme };
