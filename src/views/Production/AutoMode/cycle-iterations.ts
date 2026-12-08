export const isValidCycleIterationCount = (value: unknown): value is number => {
  return Number.isSafeInteger(value) && Number(value) >= 1;
};

export const parseCycleIterationCount = (value: unknown): number | null => {
  const parsedValue =
    typeof value === 'string' && value.trim() !== '' ? Number(value) : value;

  return isValidCycleIterationCount(parsedValue) ? parsedValue : null;
};
