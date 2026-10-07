import { v4 as uuidv4 } from 'uuid';

export const createUuid = (): string => {
  const randomUUID = globalThis.crypto?.randomUUID;

  return typeof randomUUID === 'function'
    ? randomUUID.call(globalThis.crypto)
    : uuidv4();
};
