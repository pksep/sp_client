import { defineStore } from 'pinia';
import type { ICycle, ICycleAction, CycleStatus } from './interfaces/cycle';
import { useOperationVariableStore } from './operation-variable';
import {
  getResultDuration,
  getResultExecutionKey
} from '@/views/Production/AutoMode/utils/resultExecution';

interface CycleState {
  _cycles: ICycle[];
  _selectedCycleId: number | null;
  _cycleStatus: CycleStatus;
  _currentActionIndex: number;
  _currentResultIndex: number;
  _actionStatuses: Record<number, CycleStatus>;
  _actionTimers: Record<number, number>;
  _resultStatuses: Record<string, CycleStatus>;
  _resultTimers: Record<string, number>;
  _totalElapsed: number;
  _timerInterval: ReturnType<typeof setInterval> | null;
}

export const useCycleStore = defineStore('cycle', {
  state: (): CycleState => ({
    _cycles: [],
    _selectedCycleId: null,
    _cycleStatus: 'idle',
    _currentActionIndex: 0,
    _currentResultIndex: 0,
    _actionStatuses: {},
    _actionTimers: {},
    _resultStatuses: {},
    _resultTimers: {},
    _totalElapsed: 0,
    _timerInterval: null
  }),

  getters: {
    allCycles: (state): ICycle[] => state._cycles,

    selectedCycle: (state): ICycle | null => {
      if (state._selectedCycleId === null) return null;
      return state._cycles.find(c => c.id === state._selectedCycleId) ?? null;
    },

    cycleStatus: (state): CycleStatus => state._cycleStatus,

    currentActionIndex: (state): number => state._currentActionIndex,

    actionStatuses: (state): Record<number, CycleStatus> =>
      state._actionStatuses,

    actionTimers: (state): Record<number, number> => state._actionTimers,

    resultStatuses: (state): Record<string, CycleStatus> =>
      state._resultStatuses,

    resultTimers: (state): Record<string, number> => state._resultTimers,

    totalElapsed: (state): number => state._totalElapsed,

    /** Общее время цикла (сумма duration всех действий) */
    totalDuration(): number {
      const cycle = this.selectedCycle;
      if (!cycle) return 0;
      return cycle.actions.reduce(
        (sum: number, a: ICycleAction) => sum + a.duration,
        0
      );
    },

    /** Опции для YBaseFilter */
    cycleOptions: (state): { key: string; value: string }[] => {
      return state._cycles.map(c => ({
        key: String(c.id),
        value: c.name
      }));
    }
  },

  actions: {
    setCycles(cycles: ICycle[]): void {
      this._cycles = cycles.map(cycle => ({
        ...cycle,
        actions: cycle.actions.map(action => ({ ...action }))
      }));
    },

    upsertCycle(cycle: ICycle): void {
      const index = this._cycles.findIndex(item => item.id === cycle.id);
      const normalizedCycle = {
        ...cycle,
        actions: cycle.actions.map(action => ({ ...action }))
      };

      if (index === -1) {
        this._cycles.unshift(normalizedCycle);
        return;
      }

      this._cycles[index] = normalizedCycle;
    },

    deleteCycle(cycleId: number): void {
      this._cycles = this._cycles.filter(cycle => cycle.id !== cycleId);

      if (this._selectedCycleId === cycleId) {
        this.selectCycle(null);
      }
    },

    selectCycle(cycleId: number | null): void {
      // Останавливаем таймер без установки статуса «Авария»
      if (this._timerInterval) {
        clearInterval(this._timerInterval);
        this._timerInterval = null;
      }
      this._cycleStatus = 'idle';
      this._selectedCycleId = cycleId;
      this._resetActionState();
    },

    startCycle(resetBeforeStart = false): void {
      const cycle = this.selectedCycle;
      if (!cycle) return;

      if (
        resetBeforeStart ||
        this._cycleStatus === 'completed' ||
        this._cycleStatus === 'error'
      ) {
        this._resetActionState();
      }

      this._cycleStatus = 'running';

      // Установить текущее действие как running
      const action = cycle.actions[this._currentActionIndex];
      if (action) {
        this._actionStatuses[action.id] = 'running';
        this._activateCurrentResult(action);
      }

      // Запустить таймер
      if (this._timerInterval) clearInterval(this._timerInterval);
      this._timerInterval = setInterval(() => this._tick(), 1000);
    },

    pauseCycle(): void {
      if (this._cycleStatus !== 'running') return;

      this._cycleStatus = 'paused';

      // Поставить текущее действие на паузу
      const cycle = this.selectedCycle;
      if (cycle) {
        const action = cycle.actions[this._currentActionIndex];
        if (action) {
          this._actionStatuses[action.id] = 'paused';
          this._setCurrentResultStatus(action, 'paused');
        }
      }

      if (this._timerInterval) {
        clearInterval(this._timerInterval);
        this._timerInterval = null;
      }
    },

    stopCycle(): void {
      if (this._timerInterval) {
        clearInterval(this._timerInterval);
        this._timerInterval = null;
      }
      this._cycleStatus = 'error';
      // Только текущее действие (на котором нажали «Стоп») получает статус «Авария»
      const cycle = this.selectedCycle;
      if (cycle) {
        const currentAction = cycle.actions[this._currentActionIndex];
        if (currentAction) {
          this._actionStatuses[currentAction.id] = 'error';
          this._setCurrentResultStatus(currentAction, 'error');
        }
      }
    },

    _tick(): void {
      const cycle = this.selectedCycle;
      if (!cycle || this._cycleStatus !== 'running') return;

      const action = cycle.actions[this._currentActionIndex];
      if (!action) return;

      // Увеличить таймер текущего действия
      this._actionTimers[action.id] = (this._actionTimers[action.id] || 0) + 1;
      this._totalElapsed++;

      const resultVariables = this._getActionResultVariables(action);
      if (resultVariables.length > 0) {
        const currentResult = resultVariables[this._currentResultIndex];
        if (!currentResult) return;

        const resultKey = getResultExecutionKey(
          action.id,
          currentResult.registerAddress,
          this._currentResultIndex
        );

        this._resultTimers[resultKey] =
          (this._resultTimers[resultKey] || 0) + 1;

        const resultDuration = getResultDuration(
          action.duration,
          resultVariables.length,
          this._currentResultIndex
        );

        if (this._resultTimers[resultKey] >= resultDuration) {
          this._resultStatuses[resultKey] = 'completed';

          const nextResultIndex = this._currentResultIndex + 1;
          if (nextResultIndex < resultVariables.length) {
            this._currentResultIndex = nextResultIndex;
            const nextResult = resultVariables[nextResultIndex];
            const nextResultKey = getResultExecutionKey(
              action.id,
              nextResult.registerAddress,
              nextResultIndex
            );
            this._resultStatuses[nextResultKey] = 'running';
            return;
          }
        }
      }

      // Проверить завершение действия
      if (this._actionTimers[action.id] >= action.duration) {
        this._actionStatuses[action.id] = 'completed';
        this._currentResultIndex = 0;

        // Перейти к следующему действию
        const nextIndex = this._currentActionIndex + 1;
        if (nextIndex < cycle.actions.length) {
          this._currentActionIndex = nextIndex;
          const nextAction = cycle.actions[nextIndex];
          this._actionStatuses[nextAction.id] = 'running';
          this._activateCurrentResult(nextAction);
        } else {
          // Все действия завершены
          this._cycleStatus = 'completed';
          if (this._timerInterval) {
            clearInterval(this._timerInterval);
            this._timerInterval = null;
          }
        }
      }
    },

    _resetActionState(): void {
      const cycle = this.selectedCycle;
      if (!cycle) {
        this._actionStatuses = {};
        this._actionTimers = {};
        this._resultStatuses = {};
        this._resultTimers = {};
        this._currentActionIndex = 0;
        this._currentResultIndex = 0;
        this._totalElapsed = 0;
        return;
      }

      this._currentActionIndex = 0;
      this._currentResultIndex = 0;
      this._totalElapsed = 0;
      this._actionStatuses = {};
      this._actionTimers = {};
      this._resultStatuses = {};
      this._resultTimers = {};

      for (const action of cycle.actions) {
        this._actionStatuses[action.id] = 'idle';
        this._actionTimers[action.id] = 0;

        const resultVariables = this._getActionResultVariables(action);
        resultVariables.forEach((resultVariable, resultIndex) => {
          const resultKey = getResultExecutionKey(
            action.id,
            resultVariable.registerAddress,
            resultIndex
          );

          this._resultStatuses[resultKey] = 'idle';
          this._resultTimers[resultKey] = 0;
        });
      }
    },

    _getActionResultVariables(action: ICycleAction) {
      if (!action.operationId) return [];

      const operationVariableStore = useOperationVariableStore();
      return (
        operationVariableStore.getOperationById(action.operationId)
          ?.resultVariables ?? []
      );
    },

    _activateCurrentResult(action: ICycleAction): void {
      const resultVariables = this._getActionResultVariables(action);
      if (resultVariables.length === 0) return;

      const currentResult = resultVariables[this._currentResultIndex];
      if (!currentResult) return;

      const resultKey = getResultExecutionKey(
        action.id,
        currentResult.registerAddress,
        this._currentResultIndex
      );

      this._resultStatuses[resultKey] = 'running';
    },

    _setCurrentResultStatus(action: ICycleAction, status: CycleStatus): void {
      const resultVariables = this._getActionResultVariables(action);
      if (resultVariables.length === 0) return;

      const currentResult = resultVariables[this._currentResultIndex];
      if (!currentResult) return;

      const resultKey = getResultExecutionKey(
        action.id,
        currentResult.registerAddress,
        this._currentResultIndex
      );

      this._resultStatuses[resultKey] = status;
    },

    /**
     * Применить снимок состояния, полученный от другой вкладки (режим наблюдателя).
     * Локальный таймер не запускается — значения timers/elapsed приходят уже посчитанными.
     */
    hydrateFromSnapshot(snapshot: CycleSnapshot): void {
      if (this._timerInterval) {
        clearInterval(this._timerInterval);
        this._timerInterval = null;
      }

      this._selectedCycleId = snapshot.selectedCycleId;
      this._cycleStatus = snapshot.cycleStatus;
      this._currentActionIndex = snapshot.currentActionIndex;
      this._currentResultIndex = snapshot.currentResultIndex;
      this._actionStatuses = { ...snapshot.actionStatuses };
      this._actionTimers = { ...snapshot.actionTimers };
      this._resultStatuses = { ...snapshot.resultStatuses };
      this._resultTimers = { ...snapshot.resultTimers };
      this._totalElapsed = snapshot.totalElapsed;
    },

    /** Снимок текущего состояния для трансляции в другую вкладку. */
    getSnapshot(): CycleSnapshot {
      return {
        selectedCycleId: this._selectedCycleId,
        cycleStatus: this._cycleStatus,
        currentActionIndex: this._currentActionIndex,
        currentResultIndex: this._currentResultIndex,
        actionStatuses: { ...this._actionStatuses },
        actionTimers: { ...this._actionTimers },
        resultStatuses: { ...this._resultStatuses },
        resultTimers: { ...this._resultTimers },
        totalElapsed: this._totalElapsed
      };
    }
  }
});

export interface CycleSnapshot {
  selectedCycleId: number | null;
  cycleStatus: CycleStatus;
  currentActionIndex: number;
  currentResultIndex: number;
  actionStatuses: Record<number, CycleStatus>;
  actionTimers: Record<number, number>;
  resultStatuses: Record<string, CycleStatus>;
  resultTimers: Record<string, number>;
  totalElapsed: number;
}
