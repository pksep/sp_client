import { defineStore } from 'pinia';
import type { ICycle, ICycleAction, CycleStatus } from './interfaces/cycle';

/** Захардкоженные циклы (позже будут с сервера) */
const MOCK_CYCLES: ICycle[] = [
  {
    id: 1,
    name: 'Цикл 1',
    description: 'Стандартный цикл прессования',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 15
      },
      {
        id: 2,
        title: 'Выдвижение штока',
        description: 'Давление и скорость',
        duration: 20
      },
      {
        id: 3,
        title: 'Поддержка давления',
        description: 'Давление и время',
        duration: 30
      },
      {
        id: 4,
        title: 'Возврат штока',
        description: 'Полный возврат',
        duration: 10
      },
      { id: 5, title: 'Выключение', description: 'Выключение', duration: 5 }
    ]
  },
  {
    id: 2,
    name: 'Цикл 2',
    description: 'Расширенный цикл давления',
    actions: [
      {
        id: 1,
        title: 'Инициализация',
        description: 'Проверка системы',
        duration: 10
      },
      {
        id: 2,
        title: 'Нагнетание давления',
        description: 'Установка давления',
        duration: 25
      },
      {
        id: 3,
        title: 'Удержание',
        description: 'Контроль параметров',
        duration: 40
      },
      {
        id: 4,
        title: 'Сброс давления',
        description: 'Плавный сброс',
        duration: 15
      }
    ]
  }
];

interface CycleState {
  _cycles: ICycle[];
  _selectedCycleId: number | null;
  _cycleStatus: CycleStatus;
  _currentActionIndex: number;
  _actionStatuses: Record<number, CycleStatus>;
  _actionTimers: Record<number, number>;
  _totalElapsed: number;
  _timerInterval: ReturnType<typeof setInterval> | null;
}

export const useCycleStore = defineStore('cycle', {
  state: (): CycleState => ({
    _cycles: MOCK_CYCLES,
    _selectedCycleId: null,
    _cycleStatus: 'idle',
    _currentActionIndex: 0,
    _actionStatuses: {},
    _actionTimers: {},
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
    selectCycle(cycleId: number | null): void {
      this.stopCycle();
      this._selectedCycleId = cycleId;
      this._resetActionState();
    },

    startCycle(): void {
      const cycle = this.selectedCycle;
      if (!cycle) return;

      if (this._cycleStatus === 'completed') {
        this._resetActionState();
      }

      this._cycleStatus = 'running';

      // Установить текущее действие как running
      const action = cycle.actions[this._currentActionIndex];
      if (action) {
        this._actionStatuses[action.id] = 'running';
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
      this._cycleStatus = 'idle';
      this._resetActionState();
    },

    _tick(): void {
      const cycle = this.selectedCycle;
      if (!cycle || this._cycleStatus !== 'running') return;

      const action = cycle.actions[this._currentActionIndex];
      if (!action) return;

      // Увеличить таймер текущего действия
      this._actionTimers[action.id] = (this._actionTimers[action.id] || 0) + 1;
      this._totalElapsed++;

      // Проверить завершение действия
      if (this._actionTimers[action.id] >= action.duration) {
        this._actionStatuses[action.id] = 'completed';

        // Перейти к следующему действию
        const nextIndex = this._currentActionIndex + 1;
        if (nextIndex < cycle.actions.length) {
          this._currentActionIndex = nextIndex;
          const nextAction = cycle.actions[nextIndex];
          this._actionStatuses[nextAction.id] = 'running';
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
        this._currentActionIndex = 0;
        this._totalElapsed = 0;
        return;
      }

      this._currentActionIndex = 0;
      this._totalElapsed = 0;
      this._actionStatuses = {};
      this._actionTimers = {};

      for (const action of cycle.actions) {
        this._actionStatuses[action.id] = 'idle';
        this._actionTimers[action.id] = 0;
      }
    }
  }
});
