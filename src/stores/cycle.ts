import { defineStore } from 'pinia';
import type { ICycle, ICycleAction, CycleStatus } from './interfaces/cycle';
import { getCycleActionOperation } from '@/api/cycles';
import type {
  ActionProgressEvent,
  CycleProgressEvent,
  ServerActionStatus,
  ServerCycleStatus
} from '@/api/cycle-socket';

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
  _resultActualValues: Record<string, number>;
  _resultTargetValues: Record<string, number>;
  _currentIteration: number;
  _totalIterations: number | null;
  _totalElapsed: number;
  _timerInterval: ReturnType<typeof setInterval> | null;
}

const SERVER_CYCLE_STATUS_MAP: Record<ServerCycleStatus, CycleStatus> = {
  running: 'running',
  paused: 'paused',
  completed: 'completed',
  error: 'error',
  emergency: 'error'
};

const SERVER_ACTION_STATUS_MAP: Record<ServerActionStatus, CycleStatus> = {
  running: 'running',
  completed: 'completed',
  error: 'error'
};

const getResultExecutionKey = (
  actionId: number,
  registerAddress: number,
  resultIndex: number
): string => `${actionId}:${registerAddress}:${resultIndex}`;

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
    _resultActualValues: {},
    _resultTargetValues: {},
    _currentIteration: 1,
    _totalIterations: 1,
    _totalElapsed: 0,
    _timerInterval: null
  }),

  getters: {
    allCycles: (state): ICycle[] => state._cycles,

    activeCycles: (state): ICycle[] =>
      state._cycles.filter(cycle => !cycle.isArchived),

    selectedCycle: (state): ICycle | null => {
      if (state._selectedCycleId === null) return null;
      return (
        state._cycles.find(
          cycle => cycle.id === state._selectedCycleId && !cycle.isArchived
        ) ?? null
      );
    },

    cycleStatus: (state): CycleStatus => state._cycleStatus,

    currentActionIndex: (state): number => state._currentActionIndex,

    actionStatuses: (state): Record<number, CycleStatus> =>
      state._actionStatuses,

    actionTimers: (state): Record<number, number> => state._actionTimers,

    resultStatuses: (state): Record<string, CycleStatus> =>
      state._resultStatuses,

    resultTimers: (state): Record<string, number> => state._resultTimers,

    resultActualValues: (state): Record<string, number> =>
      state._resultActualValues,

    resultTargetValues: (state): Record<string, number> =>
      state._resultTargetValues,

    currentIteration: (state): number => state._currentIteration,

    totalIterations: (state): number | null => state._totalIterations,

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
      return state._cycles
        .filter(cycle => !cycle.isArchived)
        .map(c => ({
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
      const firstAction = cycle.actions[0];

      if (firstAction && !firstAction.operationId) {
        this._actionStatuses[firstAction.id] = 'completed';
      }

      this._startElapsedTimer();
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
        this._stopElapsedTimer();
      }
    },

    stopCycle(): void {
      this._stopElapsedTimer();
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

    resetCycleProgress(): void {
      this._stopElapsedTimer();
      this._cycleStatus = 'idle';
      this._resetActionState();
    },

    applyCycleProgress(progress: CycleProgressEvent): void {
      const cycle = this.selectedCycle;
      if (!cycle || cycle.id !== progress.cycleId) return;

      const status = SERVER_CYCLE_STATUS_MAP[progress.status];
      const currentIteration = progress.currentIteration ?? 1;

      if (status === 'running' && currentIteration > this._currentIteration) {
        this._resetIterationActionState();
      }

      this._currentIteration = currentIteration;
      this._totalIterations =
        progress.totalIterations === undefined ? 1 : progress.totalIterations;

      if (status === 'running') {
        this._cycleStatus = 'running';
        this._startElapsedTimer();

        if (progress.currentActionId !== undefined) {
          this._activateServerAction(
            progress.currentActionId,
            'running',
            progress.currentCycleActionId
          );
        }
        return;
      }

      if (status === 'paused') {
        this.pauseCycle();
        return;
      }

      if (status === 'completed') {
        this._completeCycle();
        return;
      }

      this.stopCycle();
    },

    applyActionProgress(progress: ActionProgressEvent): void {
      const cycle = this.selectedCycle;
      if (!cycle || cycle.id !== progress.cycleId) return;

      this._activateServerAction(
        progress.actionId,
        SERVER_ACTION_STATUS_MAP[progress.status],
        progress.cycleActionId
      );

      if (progress.status === 'error') {
        this._cycleStatus = 'error';
        this._stopElapsedTimer();
      }

      this._applyActionStepProgress(progress);
    },

    _startElapsedTimer(): void {
      if (this._timerInterval) return;

      this._timerInterval = setInterval(() => this._tickElapsed(), 1000);
    },

    _stopElapsedTimer(): void {
      if (!this._timerInterval) return;

      clearInterval(this._timerInterval);
      this._timerInterval = null;
    },

    _tickElapsed(): void {
      const cycle = this.selectedCycle;
      if (!cycle || this._cycleStatus !== 'running') return;

      const action = cycle.actions[this._currentActionIndex];
      this._totalElapsed++;

      if (!action) return;

      this._actionTimers[action.id] = (this._actionTimers[action.id] || 0) + 1;
      this._incrementRunningResultTimers(action);
    },

    _activateServerAction(
      serverActionId: number,
      status: CycleStatus,
      cycleActionId?: string
    ): void {
      const cycle = this.selectedCycle;
      if (!cycle) return;

      const actionIndex = this._findActionIndexByServerActionId(
        serverActionId,
        cycleActionId
      );
      if (actionIndex === -1) return;

      const action = cycle.actions[actionIndex];
      if (actionIndex < this._currentActionIndex && status === 'running') {
        for (const pending of cycle.actions.slice(
          actionIndex,
          this._currentActionIndex + 1
        )) {
          this._actionStatuses[pending.id] = 'idle';
          this._setAllResultStatuses(pending, 'idle');
        }
      }
      this._currentActionIndex = actionIndex;
      this._currentResultIndex = 0;
      this._markPreviousActionsCompleted(actionIndex);
      this._actionStatuses[action.id] = status;

      if (status === 'running') {
        this._cycleStatus = 'running';
        this._setAllResultStatuses(action, 'running');
        this._startElapsedTimer();
        return;
      }

      this._setAllResultStatuses(action, status);
    },

    _findActionIndexByServerActionId(
      serverActionId: number,
      cycleActionId?: string
    ): number {
      const cycle = this.selectedCycle;
      if (!cycle) return -1;

      return cycle.actions.findIndex(action =>
        cycleActionId
          ? action.cycleActionId === cycleActionId
          : action.operationId === serverActionId ||
            action.id === serverActionId
      );
    },

    _findActionByServerActionId(
      serverActionId: number,
      cycleActionId?: string
    ): ICycleAction | null {
      const cycle = this.selectedCycle;
      if (!cycle) return null;

      return (
        cycle.actions.find(action =>
          cycleActionId
            ? action.cycleActionId === cycleActionId
            : action.operationId === serverActionId ||
              action.id === serverActionId
        ) ?? null
      );
    },

    _markPreviousActionsCompleted(actionIndex: number): void {
      const cycle = this.selectedCycle;
      if (!cycle) return;

      cycle.actions.slice(0, actionIndex).forEach(action => {
        if (this._actionStatuses[action.id] === 'error') return;

        this._actionStatuses[action.id] = 'completed';
        this._setAllResultStatuses(action, 'completed');
      });
    },

    _completeCycle(): void {
      const cycle = this.selectedCycle;
      if (!cycle) return;

      cycle.actions.forEach(action => {
        if (this._actionStatuses[action.id] === 'error') return;

        this._actionStatuses[action.id] = 'completed';
        this._setAllResultStatuses(action, 'completed');
      });

      this._currentActionIndex = Math.max(cycle.actions.length - 1, 0);
      this._cycleStatus = 'completed';
      this._stopElapsedTimer();
    },

    _setAllResultStatuses(action: ICycleAction, status: CycleStatus): void {
      const resultVariables = this._getActionResultVariables(action);
      resultVariables.forEach((resultVariable, resultIndex) => {
        const resultKey = getResultExecutionKey(
          action.id,
          resultVariable.registerAddress,
          resultIndex
        );

        if (
          status === 'running' &&
          ['completed', 'error'].includes(this._resultStatuses[resultKey])
        ) {
          return;
        }

        this._resultStatuses[resultKey] = status;
      });
    },

    _incrementRunningResultTimers(action: ICycleAction): void {
      const resultVariables = this._getActionResultVariables(action);
      resultVariables.forEach((resultVariable, resultIndex) => {
        const resultKey = getResultExecutionKey(
          action.id,
          resultVariable.registerAddress,
          resultIndex
        );

        if (this._resultStatuses[resultKey] !== 'running') return;

        this._resultTimers[resultKey] =
          (this._resultTimers[resultKey] || 0) + 1;
      });
    },

    _resetActionState(): void {
      const cycle = this.selectedCycle;
      if (!cycle) {
        this._actionStatuses = {};
        this._actionTimers = {};
        this._resultStatuses = {};
        this._resultTimers = {};
        this._resultActualValues = {};
        this._resultTargetValues = {};
        this._currentIteration = 1;
        this._totalIterations = 1;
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
      this._resultActualValues = {};
      this._resultTargetValues = {};
      this._currentIteration = 1;
      this._totalIterations = 1;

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

    _resetIterationActionState(): void {
      const cycle = this.selectedCycle;
      if (!cycle) return;

      this._currentActionIndex = 0;
      this._currentResultIndex = 0;
      this._actionStatuses = {};
      this._actionTimers = {};
      this._resultStatuses = {};
      this._resultTimers = {};
      this._resultActualValues = {};
      this._resultTargetValues = {};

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

    _applyActionStepProgress(progress: ActionProgressEvent): void {
      const action = this._findActionByServerActionId(
        progress.actionId,
        progress.cycleActionId
      );
      if (!action || !progress.currentStepType) return;

      const resultVariables = this._getActionResultVariables(action);
      const resultIndex = resultVariables.findIndex(resultVariable => {
        if (progress.currentStepOrder !== undefined)
          return resultVariable.sortOrder === progress.currentStepOrder;
        if (
          progress.currentStepId &&
          resultVariable.id === progress.currentStepId
        ) {
          return true;
        }

        const variableId =
          progress.variableId ?? progress.compareLeftVariableId;
        return Boolean(variableId && resultVariable.variableId === variableId);
      });
      if (resultIndex === -1) return;

      const resultVariable = resultVariables[resultIndex];
      const resultKey = getResultExecutionKey(
        action.id,
        resultVariable.registerAddress,
        resultIndex
      );
      const status =
        progress.currentStepStatus === 'error'
          ? 'error'
          : progress.currentStepStatus === 'completed'
            ? 'completed'
            : 'running';

      this._resultStatuses[resultKey] = status;
      this._currentResultIndex = resultIndex;

      const actualValue = progress.actualValue ?? progress.currentValue;
      if (actualValue !== undefined && actualValue !== null) {
        this._resultActualValues[resultKey] = actualValue;
      }

      if (
        progress.compareRightValue !== undefined &&
        progress.compareRightValue !== null
      ) {
        this._resultTargetValues[resultKey] = progress.compareRightValue;
        return;
      }

      if (
        progress.currentStepType === 'write' &&
        actualValue !== undefined &&
        actualValue !== null
      ) {
        this._resultTargetValues[resultKey] = actualValue;
      }
    },

    _getActionResultVariables(action: ICycleAction) {
      if (action.operationId == null) return [];

      return getCycleActionOperation(action)?.resultVariables ?? [];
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
     * Локальный таймер не запускается - значения timers/elapsed приходят уже посчитанными.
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
      this._resultActualValues = { ...(snapshot.resultActualValues ?? {}) };
      this._resultTargetValues = { ...(snapshot.resultTargetValues ?? {}) };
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
        resultActualValues: { ...this._resultActualValues },
        resultTargetValues: { ...this._resultTargetValues },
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
  resultActualValues?: Record<string, number>;
  resultTargetValues?: Record<string, number>;
  totalElapsed: number;
}
