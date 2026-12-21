import { defineStore } from 'pinia';
import type { ICycle, ICycleAction, CycleStatus } from './interfaces/cycle';
import {
  executionRows,
  getResultExecutionKey,
  type ExecutionRow
} from '@/views/Production/AutoMode/utils/resultExecution';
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
  _previousActionTimers: Record<number, number>;
  _loopIteration: number;
  _loopTotal: number | null;
  _runningKey: string | null;
  _elapsedMs: number;
  _lastEventAt: number | null;
  _receivedAt: number;
  _actionAt: number;
  _stepAt: number;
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

function executionList(actions: ICycleAction[]): ICycleAction[] {
  if (!actions.some(item => item.timeoutBranch))
    return actions.map(action => ({ ...action }));

  const result: ICycleAction[] = [];

  function append(items: ICycleAction[], alternative: boolean): void {
    for (const item of items) {
      result.push({ ...item, id: result.length + 1, alternative });
      if (item.timeoutBranch) append(item.timeoutBranch.actions, true);
    }
  }

  append(actions, false);

  return result;
}

const SERVER_ACTION_STATUS_MAP: Record<ServerActionStatus, CycleStatus> = {
  timeout: 'timeout',
  running: 'running',
  completed: 'completed',
  error: 'error'
};

export const useCycleStore = defineStore('cycle', {
  state: (): CycleState => ({
    _cycles: [],
    _selectedCycleId: null,
    _cycleStatus: 'idle',
    _currentActionIndex: 0,
    _currentResultIndex: -1,
    _actionStatuses: {},
    _actionTimers: {},
    _resultStatuses: {},
    _resultTimers: {},
    _resultActualValues: {},
    _resultTargetValues: {},
    _previousActionTimers: {},
    _loopIteration: 0,
    _loopTotal: null,
    _runningKey: null,
    _elapsedMs: 0,
    _lastEventAt: null,
    _receivedAt: 0,
    _actionAt: 0,
    _stepAt: 0,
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

    currentResultIndex: (state): number => state._currentResultIndex,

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

    rowsByAction(): Record<number, ExecutionRow[]> {
      return Object.fromEntries(
        (this.selectedCycle?.actions ?? []).map(action => [
          action.id,
          executionRows(getCycleActionOperation(action))
        ])
      );
    },

    previousActionTimers: (state): Record<number, number> =>
      state._previousActionTimers,

    loopIteration: (state): number => state._loopIteration,

    loopTotal: (state): number | null => state._loopTotal,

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
        actions: executionList(cycle.actions)
      }));
    },

    upsertCycle(cycle: ICycle): void {
      const index = this._cycles.findIndex(item => item.id === cycle.id);
      const normalizedCycle = {
        ...cycle,
        actions: executionList(cycle.actions)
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
      this._resetActionState(true);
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

      if (this._cycleStatus === 'paused') this._lastEventAt = null;
      this._cycleStatus = 'running';
      const firstAction = cycle.actions[0];

      if (firstAction && firstAction.operationId == null) {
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
        if (action && this._actionStatuses[action.id] === 'running') {
          this._actionStatuses[action.id] = 'paused';
          this._setCurrentResultStatus('paused');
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
          this._setCurrentResultStatus('error');
        }
      }
    },

    resetCycleProgress(): void {
      this._stopElapsedTimer();
      this._cycleStatus = 'idle';
      this._resetActionState();
    },

    applyCycleProgress(progress: CycleProgressEvent): void {
      if (
        this.selectedCycle?.id !== progress.cycleId ||
        !this._syncClock(progress.timestamp)
      )
        return;

      const status = SERVER_CYCLE_STATUS_MAP[progress.status];
      this._currentIteration =
        progress.currentIteration ?? this._currentIteration;
      if (progress.totalIterations !== undefined)
        this._totalIterations = progress.totalIterations;

      if (status === 'running') {
        if (progress.currentActionId !== undefined) {
          this._loopIteration = progress.loopIteration ?? 0;
          this._loopTotal = progress.loopTotal ?? null;
          if (!progress.actionCompleted) {
            this._activateServerAction(
              progress.currentActionId,
              'running',
              progress.currentCycleActionId
            );
          }
        }
        this._cycleStatus = 'running';
        this._startElapsedTimer();
        return;
      }

      if (status === 'paused') {
        this.pauseCycle();
      } else if (status === 'completed') {
        this._completeCycle();
      } else {
        this.stopCycle();
      }
    },

    applyActionProgress(progress: ActionProgressEvent): void {
      if (
        this.selectedCycle?.id !== progress.cycleId ||
        !this._syncClock(progress.timestamp)
      )
        return;

      const action = this._activateServerAction(
        progress.actionId,
        SERVER_ACTION_STATUS_MAP[progress.status],
        progress.cycleActionId
      );
      if (!action) return;

      if (progress.currentStepType)
        this._applyActionStepProgress(action, progress);
      if (progress.status === 'error') {
        this._cycleStatus = 'error';
        this._setCurrentResultStatus('error');
        this._stopElapsedTimer();
      } else if (progress.status === 'timeout') {
        this._setCurrentResultStatus('timeout');
        this._runningKey = null;
      } else if (progress.status === 'completed') {
        this._setAllResultStatuses(action, 'completed');
        this._runningKey = null;
      }
    },

    _startElapsedTimer(): void {
      if (this._timerInterval) return;

      this._receivedAt = performance.now();
      this._timerInterval = setInterval(() => {
        if (this._cycleStatus !== 'running') return;

        this._renderElapsed(
          this._elapsedMs + performance.now() - this._receivedAt
        );
      }, 200);
    },

    _stopElapsedTimer(): void {
      if (!this._timerInterval) return;

      clearInterval(this._timerInterval);
      this._timerInterval = null;
    },

    // Use server deltas for measurements and interpolate locally only between events.
    _syncClock(timestamp: string | Date): boolean {
      const now = new Date(timestamp).getTime();
      if (!Number.isFinite(now)) return true;
      if (this._lastEventAt !== null && now < this._lastEventAt) return false;

      if (this._cycleStatus === 'running' && this._lastEventAt !== null) {
        this._elapsedMs += now - this._lastEventAt;
        this._renderElapsed(this._elapsedMs);
      }

      this._lastEventAt = now;
      this._receivedAt = performance.now();

      return true;
    },

    _renderElapsed(ms: number): void {
      this._totalElapsed = Math.floor(ms / 1000);
      const action = this.selectedCycle?.actions[this._currentActionIndex];
      if (!action || this._actionStatuses[action.id] !== 'running') return;

      this._actionTimers[action.id] = (ms - this._actionAt) / 1000;
      if (
        this._runningKey &&
        this._resultStatuses[this._runningKey] === 'running'
      ) {
        this._resultTimers[this._runningKey] = (ms - this._stepAt) / 1000;
      }
    },

    _activateServerAction(
      serverActionId: number,
      status: CycleStatus,
      cycleActionId?: string
    ): ICycleAction | undefined {
      const cycle = this.selectedCycle;
      if (!cycle) return;

      const actionIndex = cycle.actions.findIndex(action =>
        cycleActionId
          ? action.cycleActionId === cycleActionId
          : action.operationId === serverActionId
      );
      const action = cycle.actions[actionIndex];
      if (!action) return;

      const previousIndex = this._currentActionIndex;
      const previousStatus = this._actionStatuses[action.id];
      if (
        status === 'running' &&
        previousIndex === actionIndex &&
        previousStatus === 'running'
      )
        return action;

      if (
        status === 'running' &&
        (actionIndex < previousIndex ||
          previousStatus === 'completed' ||
          previousStatus === 'timeout')
      ) {
        for (const item of cycle.actions.slice(actionIndex, previousIndex + 1))
          this._clearAction(item);
      }

      if (
        previousIndex !== actionIndex ||
        this._actionStatuses[action.id] === 'idle'
      ) {
        for (const item of cycle.actions.slice(previousIndex, actionIndex)) {
          if (item.alternative !== undefined && item.operationId != null)
            continue;
          if (
            this._actionStatuses[item.id] === 'completed' ||
            this._actionStatuses[item.id] === 'error'
          )
            continue;

          this._actionStatuses[item.id] = 'completed';
          this._setAllResultStatuses(item, 'completed');
        }

        this._actionAt = this._elapsedMs;
        this._currentResultIndex = -1;
        this._runningKey = null;
      }

      this._currentActionIndex = actionIndex;
      this._actionStatuses[action.id] = status;

      if (status === 'running') {
        this._cycleStatus = 'running';
        this._setCurrentResultStatus('running');
        this._startElapsedTimer();
      }

      return action;
    },

    _completeCycle(): void {
      const cycle = this.selectedCycle;
      if (!cycle) return;

      for (const action of cycle.actions) {
        if (action.alternative !== undefined && action.operationId != null)
          continue;
        if (['error', 'completed'].includes(this._actionStatuses[action.id]))
          continue;

        this._actionStatuses[action.id] = 'completed';
        this._setAllResultStatuses(action, 'completed');
      }

      this._currentActionIndex = Math.max(cycle.actions.length - 1, 0);
      this._runningKey = null;
      this._cycleStatus = 'completed';
      this._stopElapsedTimer();
    },

    _setAllResultStatuses(action: ICycleAction, status: CycleStatus): void {
      for (const row of this.rowsByAction[action.id] ?? []) {
        const key = getResultExecutionKey(
          action.id,
          row.registerAddress,
          row.executionIndex
        );
        this._resultStatuses[key] = status;
      }
    },

    _clearAction(action: ICycleAction): void {
      if (this._actionStatuses[action.id] === 'completed') {
        this._previousActionTimers[action.id] = this._actionTimers[action.id];
      }

      this._actionStatuses[action.id] = 'idle';
      this._actionTimers[action.id] = 0;
      for (const row of this.rowsByAction[action.id] ?? []) {
        const key = getResultExecutionKey(
          action.id,
          row.registerAddress,
          row.executionIndex
        );
        this._resultStatuses[key] = 'idle';
        this._resultTimers[key] = 0;
        delete this._resultActualValues[key];
        delete this._resultTargetValues[key];
      }
    },

    _resetActionState(clearHistory = false): void {
      if (clearHistory) {
        this._previousActionTimers = {};
        this._actionStatuses = {};
        this._actionTimers = {};
      }

      this._currentActionIndex = 0;
      this._currentResultIndex = -1;
      this._totalElapsed = 0;
      this._elapsedMs = 0;
      this._lastEventAt = null;
      this._actionAt = 0;
      this._stepAt = 0;
      this._runningKey = null;
      this._loopIteration = 0;
      this._loopTotal = null;
      this._resultStatuses = {};
      this._resultTimers = {};
      this._resultActualValues = {};
      this._resultTargetValues = {};
      this._currentIteration = 1;
      this._totalIterations = 1;

      for (const action of this.selectedCycle?.actions ?? [])
        this._clearAction(action);
    },

    _applyActionStepProgress(
      action: ICycleAction,
      progress: ActionProgressEvent
    ): void {
      const rows = this.rowsByAction[action.id] ?? [];
      const variableId = progress.variableId ?? progress.compareLeftVariableId;
      const matches = (row: ExecutionRow): boolean =>
        row.stepType === progress.currentStepType &&
        (variableId == null || row.variableId === variableId);

      const next = rows[progress.completedResults];
      const row =
        next &&
        matches(next) &&
        (progress.currentStepOrder == null ||
          next.sortOrder === progress.currentStepOrder)
          ? next
          : rows.find(
              item =>
                matches(item) && item.sortOrder === progress.currentStepOrder
            ) ??
            rows.find(
              item =>
                matches(item) &&
                progress.currentStepId != null &&
                item.id === progress.currentStepId
            ) ??
            rows.find(matches);
      if (!row) return;

      const key = getResultExecutionKey(
        action.id,
        row.registerAddress,
        row.executionIndex
      );
      const status = progress.currentStepStatus ?? 'running';
      if (this._runningKey !== key) {
        this._setCurrentResultStatus('completed');
        this._stepAt = this._elapsedMs;
      }

      this._currentResultIndex = row.executionIndex;
      this._resultStatuses[key] = status;
      this._runningKey = status === 'running' ? key : null;

      const actual = progress.actualValue ?? progress.currentValue;
      if (actual != null) this._resultActualValues[key] = actual;
      if (progress.compareRightValue != null)
        this._resultTargetValues[key] = progress.compareRightValue;
    },

    _setCurrentResultStatus(status: CycleStatus): void {
      if (this._runningKey) this._resultStatuses[this._runningKey] = status;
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
      this._previousActionTimers = { ...snapshot.previousActionTimers };
      this._loopIteration = snapshot.loopIteration ?? 0;
      this._loopTotal = snapshot.loopTotal ?? null;
      this._currentIteration = snapshot.currentIteration ?? 1;
      this._totalIterations =
        snapshot.totalIterations === undefined ? 1 : snapshot.totalIterations;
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
        previousActionTimers: { ...this._previousActionTimers },
        loopIteration: this._loopIteration,
        loopTotal: this._loopTotal,
        currentIteration: this._currentIteration,
        totalIterations: this._totalIterations,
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
  previousActionTimers?: Record<number, number>;
  loopIteration?: number;
  loopTotal?: number | null;
  currentIteration?: number;
  totalIterations?: number | null;
  resultStatuses: Record<string, CycleStatus>;
  resultTimers: Record<string, number>;
  resultActualValues?: Record<string, number>;
  resultTargetValues?: Record<string, number>;
  totalElapsed: number;
}
