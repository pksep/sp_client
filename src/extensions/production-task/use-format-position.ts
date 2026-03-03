export const useFormatPosition = (
  productionOperations: any,
  operations: any
) => {
  for (const item of productionOperations) {
    item.operationPositions = operations
      .map(operation => {
        const filtersMyPositions = operation.productionOperatioins.filter(
          position => position.id === item.id
        );

        return filtersMyPositions
          .map(el => {
            const currentOperation = el.entity.techProcesses.operations.filter(
              ops => ops.id === el.operationId
            );

            return currentOperation.map(curOperation => ({
              id: curOperation.id,
              full_name: operation.full_name,
              tOperationId: operation.tOperationId,
              employeeIds: el.selectedUsers,
              equipmentIds: el.selectedEquipments,
              employeePositions: el.selectedUsers.map((userId: number) => ({
                userId
              })),
              equipmentPositions: el.selectedEquipments.map(
                (equipmentId: number) => ({
                  equipmentId
                })
              )
            }));
          })
          .flat();
      })
      .filter(operation => operation.length)
      .flat();
  }

  return productionOperations;
};
