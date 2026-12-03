import { createContext } from 'react';

const DialogContext = createContext<() => void>(() => {});

export { DialogContext };
