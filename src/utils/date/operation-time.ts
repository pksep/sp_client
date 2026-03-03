import { ModelOperation, OperationTime } from '@pksep/zod-shared';

export const handleCalculateTime = (
  operation: ModelOperation,
  quantity: number
): number => {
  const operationTime = new OperationTime(operation, quantity);

  return operationTime.count;
};

export const calculateTotalProductionTime = (
  operations: ModelOperation[],
  productionQuantity: number
): number => {
  return (
    operations?.reduce((prev, currentOperation) => {
      const currentTime = handleCalculateTime(
        currentOperation,
        productionQuantity
      );
      return prev + currentTime;
    }, 0) || 0
  );
};
