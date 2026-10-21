const FALSE_VALUES = new Set(['false', '0', 'no', 'off']);

export const isAuthLoginFieldVisible = (
  value: unknown = import.meta.env.VITE_AUTH_SHOW_LOGIN_FIELD
): boolean => {
  if (typeof value !== 'string') return true;

  return !FALSE_VALUES.has(value.trim().toLowerCase());
};
