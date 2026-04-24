export const getResultExecutionKey = (
  actionId: number,
  registerAddress: number,
  resultIndex: number
): string => {
  return `${actionId}:${registerAddress}:${resultIndex}`;
};

export const getResultDuration = (
  actionDuration: number,
  resultCount: number,
  resultIndex: number
): number => {
  if (resultCount <= 0) return 0;

  const baseDuration = Math.floor(actionDuration / resultCount);
  const remainder = actionDuration % resultCount;

  return baseDuration + (resultIndex < remainder ? 1 : 0);
};
