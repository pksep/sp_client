import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { IGetOperarationListResponse } from '@/stores/interfaces/production-task';
import {
  ChangeDueDateDto,
  CreateProductionTaskDtoZodType,
  EnumSubdivision,
  GetPercentCreatedByProductionTasksDtoZodType,
  GetProductionTaskByUserDtoZodType,
  GetProductionTaskByEquipmentDtoZodType,
  GetProductionTaskDtoZodType,
  GetResultWorksDtoZodType,
  GetTOperationsListDtoZodType,
  IPaginationReturnData,
  ITotalTimeForOnlineBoard,
  IUnicalUsers,
  ModelAssemble,
  ModelMetaloworking,
  ModelOperation,
  ModelProductionTask,
  OnlineBoardWorkingDtoZodType,
  PlanForProductionTaskDtoZodType,
  ProductionTaskByEntityDtoZodType,
  QueueResponseType,
  ResultWorksData,
  StockOrderType,
  UpdateProductionTaskDtoZodType,
  SetStartTimeDtoZodType,
  IUnicalEquipments,
  CreateProductionOperationPosZodType,
  GetDeficitsDetalByProductionTaskDtoZodType,
  IGetDeficitsDetalByProductionTask
} from '@pksep/zod-shared';

export const useProductionTaskStore = defineStore('production_task', {
  state: () => ({
    _onlineBoardItems: [],
    _onlineBoardCount: 0,
    _onlineBoardProductionItems: [],
    _onlineBoardProductionCount: 0,
    _onlineBoardProductionMOItems: [],
    _onlineBoardProductionMOCount: 0,
    _planProductionTaskMo: [],
    _planProductionTaskMoCount: 0,
    _planProductionTaskAss: [],
    _planProductionTaskAssCount: 0,
    _planSelected: [],
    _productionTask: [],
    _countProductionTask: 0,
    _countOnlineBoardReandessToComplectation: 0,
    _countOnlineBoardProductionReandessToComplectation: 0,
    _allTaskForAllUser: [],
    _allTaskForAllEquipment: []
  }),
  getters: {
    getOnlineBoardItems: state => state._onlineBoardItems,
    getOnlineBoardCount: state => state._onlineBoardCount,
    getOnlineBoardProductionItems: state => state._onlineBoardProductionItems,
    getOnlineBoardProductionCount: state => state._onlineBoardProductionCount,
    getOnlineBoardProductionMOItems: state =>
      state._onlineBoardProductionMOItems,
    getOnlineBoardProductionMOCount: state =>
      state._onlineBoardProductionMOCount,
    getProductionTaskMo: state => state._planProductionTaskMo,
    getProductionTaskAss: state => state._planProductionTaskAss,
    getProductionTaskMoCount: state => state._planProductionTaskMoCount,
    getProductionTaskAssCount: state => state._planProductionTaskAssCount,
    getProductionTask: state => state._productionTask,
    getProductionTaskCount: state => state._countProductionTask,
    getPlanSelected: state => state._planSelected,
    getAllTaskForAllUser: state => state._allTaskForAllUser,
    getAllTaskForAllEquipment: state => state._allTaskForAllEquipment,
    getOnlineBoardReandessToComplectation: state =>
      state._countOnlineBoardReandessToComplectation,
    getOnlineBoardProductionReandessToComplectation: state =>
      state._countOnlineBoardProductionReandessToComplectation
  },
  actions: {
    async fetchOnlineBoardItems(data: OnlineBoardWorkingDtoZodType): Promise<
      IPaginationReturnData<ModelMetaloworking | ModelAssemble> & {
        complect: number[];
        resultTime: ITotalTimeForOnlineBoard;
      }
    > {
      const result = await Reqi(`api/online-board/list`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!result) return null;

      if (data.page === 0)
        this._countOnlineBoardReandessToComplectation =
          result.complect?.length || 0;

      if (data.page) {
        this.pushOnlineBoardItems(result.rows);
      } else {
        this.refreshOnlineBoardItems(result.rows, result.count);
      }
      return result;
    },

    async fetchOnlineBoardProductionItems(
      data: OnlineBoardWorkingDtoZodType
    ): Promise<
      IPaginationReturnData<ModelMetaloworking | ModelAssemble> & {
        complect: number[];
        resultTime: ITotalTimeForOnlineBoard;
      }
    > {
      const result = await Reqi(`api/online-board/production/list`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!result) return null;

      if (data.page === 0)
        this._countOnlineBoardProductionReandessToComplectation =
          result.complect?.length;

      if (data.page) {
        this.pushOnlineBoardProductionItems(result.rows, result.count);
      } else {
        this.refreshOnlineBoardProductionItems(result.rows, result.count);
      }

      return result;
    },

    async fetchOnlineBoardProductionMOItems(
      data: GetDeficitsDetalByProductionTaskDtoZodType
    ): Promise<
      IPaginationReturnData<IGetDeficitsDetalByProductionTask> & {
        time: ITotalTimeForOnlineBoard;
        complect: number[];
      }
    > {
      const result = await Reqi(`api/production-task/detal/deficit`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!result) return null;

      if (data.page) {
        this.pushOnlineBoardProductionMOItems(result.rows, result.count);
      } else {
        this.refreshOnlineBoardProductionMOItems(result.rows, result.count);
      }

      return result;
    },

    async fetchPlanForProductionTask(
      data: PlanForProductionTaskDtoZodType
    ): Promise<IPaginationReturnData<ModelMetaloworking[] | ModelAssemble[]>> {
      const result = await Reqi(`api/production-task/by-plan`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!result) return null;

      if (data.page) {
        this.pushPlanProductionTask(result, data.workingType);
      } else {
        this.refreshPlanProductionTask(result, data.workingType);
      }

      return result;
    },
    async fetchCreateProductionTask(
      data: CreateProductionTaskDtoZodType
    ): Promise<ModelProductionTask> {
      const result: QueueResponseType<ModelProductionTask> = await Reqi(
        `api/production-task/`,
        {
          method: 'POST',
          body: JSON.stringify(data),
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          }
        }
      );
      if (!result) return null;

      return result.data;
    },
    async fetchGetProductionTaskPagination(
      data: GetProductionTaskDtoZodType
    ): Promise<IPaginationReturnData<ModelProductionTask>> {
      const result = await Reqi(`api/production-task/list`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!result) return null;
      this.refreshProductionTask(result);
      return result;
    },

    async fetchGetProductionTaskWithOperationsPagination(
      data: GetProductionTaskDtoZodType
    ): Promise<IPaginationReturnData<ModelProductionTask>> {
      const result = await Reqi(`api/production-task/list-with-operations`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!result) return null;
      this.refreshProductionTask(result);
      return result;
    },

    async fetchBanProductionTask(productionTaskId: number): Promise<void> {
      const result = await Reqi(`api/production-task/ban/${productionTaskId}`, {
        method: 'DELETE'
      });
      if (!result) return null;
      this.refreshStatusProductionTask({ productionTaskId });
    },
    /**
     * Меняем дату готовности для ПЗ
     * @param data
     * @returns
     */
    async fetchUpdateDueDateProductionTask(
      data: ChangeDueDateDto
    ): Promise<ModelProductionTask> {
      const result = await Reqi(`api/production-task/due-date`, {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (result) this.refreshDueDateProductionTask(data);

      return result;
    },
    async fetchUpdateProductionTask(
      data: UpdateProductionTaskDtoZodType
    ): Promise<ModelProductionTask> {
      const result = await Reqi(`api/production-task/`, {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });

      return result;
    },
    async fetchGetTaskByUser(data: GetProductionTaskByUserDtoZodType) {
      const result = await Reqi(`api/production-task/by-user`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!result) return false;
      const { workingPosition } = result;

      this.setSelectedPlan(workingPosition);
      return result;
    },

    async setStartTime(data: SetStartTimeDtoZodType) {
      const result = await Reqi(`api/production-task/set/start/time`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      return result;
    },

    async getStartTime(userId: number) {
      const result = await Reqi(`api/production-task/get/start/time/${userId}`);
      return result;
    },

    async setOrderIndex(idx: number, operationPosId: number) {
      const result: QueueResponseType<ModelProductionTask> = await Reqi(
        `api/production-task/change/index/${idx}/${operationPosId}`,
        {
          method: 'Put'
        }
      );
      if (!result) return null;

      return result.data;
    },

    async fetchGetTaskByEquipment(
      data: GetProductionTaskByEquipmentDtoZodType
    ) {
      const result = await Reqi(`api/production-task/by-equipment`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!result) return false;
      const { workingPosition } = result;

      this.setSelectedPlan(workingPosition);
      return result;
    },

    async fetchNeedsByProductionTask(
      data: GetPercentCreatedByProductionTasksDtoZodType
    ): Promise<number> {
      const result = await Req(
        `api/production-task/shipment/${data.productionType}/${data.id}`
      );
      if (!result) return 0;

      return result;
    },
    async fetchCalculatePercentByProductionTask(
      data: GetPercentCreatedByProductionTasksDtoZodType
    ): Promise<number> {
      const result = await Reqi(
        `api/production-task/percent/${data.productionType}/${data.id}`
      );
      if (!result) return 0;

      return result;
    },
    async fetchGetTaskCount(): Promise<number> {
      const result = await Reqi(`api/production-task/count`);
      return result;
    },
    async fetchProductionTaskById(productionTaskId: number) {
      const result = await Reqi(
        `api/production-task/by-id/${productionTaskId}`
      );
      return result;
    },
    async fetchGetTaskForAllUser(
      subdivisonType: EnumSubdivision
    ): Promise<IUnicalUsers[]> {
      const result = await Reqi(
        `api/production-task/for-all-users/${subdivisonType}`
      );
      if (result) this.refreshAllTaskForAllUser(result);

      return result;
    },

    async fetchGetTaskForAllEquipment(
      typeOperationId?: string | number
    ): Promise<IUnicalEquipments[]> {
      let row = `api/production-task/for-all-equipments`;
      if (typeOperationId)
        row = `api/production-task/for-all-equipments?typeOperationId=${typeOperationId}`;

      const result = await Reqi(row);
      if (result) this.refreshAllTaskForAllEquipment(result);

      return result;
    },

    async fetchTOpeartionList(
      data: GetTOperationsListDtoZodType
    ): Promise<IGetOperarationListResponse[]> {
      const result = await Reqi(`api/production-task/toperations-list`, {
        query: data
      });

      return result;
    },

    async fetchGetResultWorks(
      data: GetResultWorksDtoZodType
    ): Promise<ResultWorksData[]> {
      const result = await Reqi(`api/production-task/result-works`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      return result;
    },
    async fetchByEntity(
      data: ProductionTaskByEntityDtoZodType
    ): Promise<ModelProductionTask[]> {
      const result = await Reqi(`api/production-task/by-entity`, {
        query: data
      });
      return result;
    },
    /**
     * Добавляем позиции в ПЗ
     * @param data
     * @returns
     */
    async addingProductionTaskPositions(
      data: CreateProductionOperationPosZodType
    ) {
      const result = await Reqi(`api/production-task/create/operation/pos`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      return result.data;
    },
    async updateProductionTaskPositions(
      data: CreateProductionOperationPosZodType
    ) {
      const result = await Reqi(`api/production-task/update/operation/pos`, {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      return result.data;
    },
    async deleteProductionTaskPositions(id: number) {
      const result = await Reqi(`api/production-task/ban/operation/pos/${id}`, {
        method: 'DELETE'
      });
      return result;
    },
    refreshPlanProductionTask(result: any, wType: StockOrderType) {
      if (wType === StockOrderType.ass) {
        this._planProductionTaskAss = result.rows;
        this._planProductionTaskAssCount = result.count;
      } else {
        this._planProductionTaskMo = result.rows;
        this._planProductionTaskMoCount = result.count;
      }
    },
    pushPlanProductionTask(result: any, wType: StockOrderType) {
      if (wType === StockOrderType.ass) {
        this._planProductionTaskAss = this._planProductionTaskAss.concat(
          result.rows
        );
      } else {
        this._planProductionTaskMo = this._planProductionTaskMo.concat(
          result.rows
        );
      }
    },
    refreshOnlineBoardItems(
      result: ModelMetaloworking[] | ModelAssemble[],
      count = 0
    ) {
      this._onlineBoardItems = result || [];
      this._onlineBoardCount = count;
    },
    pushOnlineBoardItems(result: ModelMetaloworking[] | ModelAssemble[]) {
      this._onlineBoardItems = this._onlineBoardItems.concat(result);
      if (result.length === 0) {
        this._onlineBoardCount = this._onlineBoardItems.length;
      }
    },
    refreshOnlineBoardProductionItems(
      result: ModelMetaloworking[] | ModelAssemble[],
      count = 0
    ) {
      this._onlineBoardProductionItems = result || [];
      this._onlineBoardProductionCount = count;
    },
    pushOnlineBoardProductionItems(
      result: ModelMetaloworking[] | ModelAssemble[]
    ) {
      this._onlineBoardProductionItems =
        this._onlineBoardProductionItems.concat(result);
      if (result.length === 0) {
        this._onlineBoardProductionCount = 0;
      }
    },
    refreshOnlineBoardProductionMOItems(
      result: ModelMetaloworking[] | ModelAssemble[],
      count = 0
    ) {
      this._onlineBoardProductionMOItems = result || [];
      this._onlineBoardProductionMOCount = count;
    },
    pushOnlineBoardProductionMOItems(
      result: ModelMetaloworking[] | ModelAssemble[]
    ) {
      this._onlineBoardProductionMOItems =
        this._onlineBoardProductionMOItems.concat(result);
      if (result.length === 0) {
        this._onlineBoardProductionMOCount = 0;
      }
    },
    cleanProductionTask() {
      this._productionTask = [];
      this._countProductionTask = 0;
    },
    clearOnlineBoardProductionItems() {
      this._onlineBoardProductionItems = [];
      this._onlineBoardProductionCount = 0;
    },
    clearOnlineBoardItems() {
      this._onlineBoardItems = [];
      this._onlineBoardCount = 0;
    },
    clearOnlineBoardProductionMOItems() {
      this._onlineBoardProductionMOItems = [];
      this._onlineBoardProductionMOCount = 0;
    },
    refreshProductionTask(result: any) {
      this._productionTask = this._productionTask.concat(result.rows);
      this._countProductionTask = result.rows.length
        ? result.count
        : this._countProductionTask.length;
    },
    refreshStatusProductionTask(
      result: UpdateStatusProductionTaskEnumDtoZodType
    ) {
      const findProductionTask = this._productionTask.find(
        el => el.id === result.productionTaskId
      );
      if (!findProductionTask) return;
      findProductionTask.ban = true;
    },
    refreshDueDateProductionTask(result: any) {
      const findProductionTask = this._productionTask.find(
        el => el.id === result.productionTaskId
      );
      if (!findProductionTask) return;
      findProductionTask.dueDate = result.dueDate;
    },
    setSelectedPlan(selectedPlan: any) {
      this._planSelected = selectedPlan;
    },
    refreshAllTaskForAllUser(result: any) {
      this._allTaskForAllUser = result;
    },
    refreshAllTaskForAllEquipment(result: any) {
      this._allTaskForAllEquipment = result;
    },
    /**
     * Устанавливает новую дату выполнения для задачи по id
     * @param id
     * @param date
     * @returns
     */
    setDueDateProductionTask(id: number, date: Date): void {
      const task = this._productionTask.find(task => task.id === id);

      if (!task) return;

      task.due_data = date.toString();
    },
    addItemsForGoals(newItem: any, type: StockOrderType) {
      const items =
        type === StockOrderType.ass
          ? this._planProductionTaskAss
          : this._planProductionTaskMo;

      items.push(newItem);
    },
    removeItemsForGoals(removeItem: any, type: StockOrderType) {
      if (type === StockOrderType.ass) {
        this._planProductionTaskAss = this._planProductionTaskAss.filter(
          el => el.id !== removeItem.id
        );
      }

      if (type === StockOrderType.metall) {
        this._planProductionTaskMo = this._planProductionTaskMo.filter(
          el => el.id !== removeItem.id
        );
      }
    },

    /**
     * Удаляет отметку из ПЗ
     * @param markId
     * @param taksId
     * @returns
     */
    deleteMarkInOnlineBoardItem(markId: number, taksId: number): void {
      const task = this._onlineBoardItems.find(el => el.id === taksId);

      if (!task) return;

      const operation = task.operations.find(operation =>
        operation.marks.find(mark => mark.id === markId)
      );

      if (!operation) return;

      operation.marks = operation.marks.filter(mark => mark.id !== markId);

      operation.markCreated = operation.marks.reduce((acc, mark) => {
        if (!mark.ban) return (acc += mark.kol);
      }, 0);
    },

    /**
     * Обновляет операции в онлайн табло по новым операциям
     * @param newOperations
     * @param taskId
     * @returns
     */
    updateOnlineBoardItemOperation(
      newOperations: ModelOperation[],
      taskId: number
    ): void {
      const task = this._onlineBoardItems.find(el => el.id === taskId);
      if (!task) return;

      task.operations = task.operations.map(operation => {
        const newOperation = newOperations.find(el => el.id === operation.id);
        if (!newOperation)
          return {
            ...operation
          };

        operation.marks = newOperation.marks;

        const markCreated = newOperation.marks.reduce((acc, mark) => {
          if (!mark.ban) return (acc += mark.kol);
        }, 0);

        return {
          ...operation,
          markCreated:
            markCreated >= task.actualCount ? task.actualCount : markCreated
        };
      });
    },

    /**
     * Обновляет операции в онлайн табло ПЗ по новым операциям
     * @param newOperations
     * @param productionId
     * @returns
     */
    updateOnlineBoardProductionItemOpeartion(
      newOperations: ModelOperation[],
      productionId: number
    ): void {
      // Получаем массив ПЗ с обновленными операциями
      const items = this._onlineBoardProductionItems.filter(item =>
        item.production.find(production => production.id === productionId)
      );
      if (productionId === 0) return;

      // Получаем массив сущностей с обновленными операциями
      const productions = [];

      items.forEach(item => {
        const production = item.production.find(el => el.id === productionId);
        if (!production) return;

        productions.push(production);
      });

      for (const production of productions) {
        production.operations = production.operations.map(operation => {
          const newOperation = newOperations.find(el => el.id === operation.id);
          if (!newOperation)
            return {
              ...operation
            };

          operation.marks = newOperation.marks;

          const markCreated = newOperation.marks.reduce((acc, mark) => {
            if (!mark.ban) return (acc += mark.kol);
          }, 0);

          return {
            ...operation,
            markCreated
          };
        });
      }
    }
  }
});
