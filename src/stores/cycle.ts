import { defineStore } from 'pinia';
import type { ICycle, ICycleAction, CycleStatus } from './interfaces/cycle';
import { useOperationVariableStore } from './operation-variable';
import {
  getResultDuration,
  getResultExecutionKey
} from '@/views/Production/AutoMode/utils/resultExecution';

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
        title: 'Поднятие штока',
        description: 'Выдвижение основного штока пресса',
        duration: 20,
        operationId: 1
      },
      {
        id: 3,
        title: 'Нагнетание давления',
        description: 'Повышение давления в гидросистеме',
        duration: 30,
        operationId: 3
      },
      {
        id: 4,
        title: 'Выдержка под давлением',
        description: 'Удержание давления в течение заданного времени',
        duration: 25,
        operationId: 13
      },
      {
        id: 5,
        title: 'Сброс давления',
        description: 'Плавное снижение давления до нуля',
        duration: 15,
        operationId: 4
      },
      { id: 6, title: 'Выключение', description: 'Выключение', duration: 5 }
    ]
  },
  {
    id: 2,
    name: 'Цикл 2',
    description: 'Расширенный цикл давления',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 10
      },
      {
        id: 2,
        title: 'Нагнетание давления',
        description: 'Установка давления',
        duration: 25,
        operationId: 3
      },
      {
        id: 3,
        title: 'Рабочий ход',
        description: 'Прессование заготовки с контролем усилия',
        duration: 40,
        operationId: 10
      },
      {
        id: 4,
        title: 'Сброс давления',
        description: 'Плавный сброс',
        duration: 15,
        operationId: 4
      },
      { id: 5, title: 'Выключение', description: 'Выключение', duration: 5 }
    ]
  },
  {
    id: 3,
    name: 'Цикл 3',
    description: 'Тестовый цикл калибровки',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Контроль температуры масла',
        description: 'Мониторинг температуры рабочей жидкости',
        duration: 20,
        operationId: 14
      },
      {
        id: 3,
        title: 'Контроль уровня масла',
        description: 'Проверка уровня масла в баке',
        duration: 10,
        operationId: 8
      },
      { id: 4, title: 'Выключение', description: 'Выключение', duration: 5 }
    ]
  },
  {
    id: 4,
    name: 'Цикл 4',
    description: 'Ускоренный цикл прессования',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Быстрый ход вниз',
        description: 'Ускоренное перемещение траверсы вниз',
        duration: 8,
        operationId: 9
      },
      {
        id: 3,
        title: 'Рабочий ход',
        description: 'Основная операция',
        duration: 12,
        operationId: 10
      },
      { id: 4, title: 'Выключение', description: 'Выключение', duration: 3 }
    ]
  },
  {
    id: 5,
    name: 'Цикл 5',
    description: 'Цикл формовки',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Подогрев пресс-формы',
        description: 'Нагрев пресс-формы до рабочей температуры',
        duration: 30,
        operationId: 5
      },
      {
        id: 3,
        title: 'Опускание штока',
        description: 'Возврат штока в исходное положение',
        duration: 15,
        operationId: 2
      },
      { id: 4, title: 'Выключение', description: 'Выключение', duration: 5 }
    ]
  },
  {
    id: 6,
    name: 'Цикл 6',
    description: 'Цикл штамповки листов',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Опускание штока',
        description: 'Возврат штока в исходное положение',
        duration: 25,
        operationId: 2
      },
      {
        id: 3,
        title: 'Нагнетание давления',
        description: 'Повышение давления в гидросистеме',
        duration: 10,
        operationId: 3
      },
      {
        id: 4,
        title: 'Выключение',
        description: 'Выключение',
        duration: 5
      }
    ]
  },
  {
    id: 7,
    name: 'Цикл 7',
    description: 'Цикл горячего прессования',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Подогрев пресс-формы',
        description: 'Нагрев пресс-формы до рабочей температуры',
        duration: 40,
        operationId: 5
      },
      {
        id: 3,
        title: 'Рабочий ход',
        description: 'Горячее прессование',
        duration: 30,
        operationId: 10
      },
      {
        id: 4,
        title: 'Выключение',
        description: 'Выключение',
        duration: 5
      }
    ]
  },
  {
    id: 8,
    name: 'Цикл 8',
    description: 'Цикл холодного прессования',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Рабочий ход',
        description: 'Холодное прессование',
        duration: 20,
        operationId: 10
      },
      {
        id: 3,
        title: 'Сброс давления',
        description: 'Плавный сброс',
        duration: 8,
        operationId: 4
      },
      {
        id: 4,
        title: 'Выключение',
        description: 'Выключение',
        duration: 3
      }
    ]
  },
  {
    id: 9,
    name: 'Цикл 9',
    description: 'Многоступенчатый цикл давления',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Нагнетание давления',
        description: 'Низкое давление',
        duration: 10,
        operationId: 3
      },
      {
        id: 3,
        title: 'Выдержка под давлением',
        description: 'Удержание давления',
        duration: 15,
        operationId: 13
      },
      {
        id: 4,
        title: 'Регулировка клапана воздуха',
        description: 'Установка давления воздуха',
        duration: 20,
        operationId: 15
      },
      {
        id: 5,
        title: 'Выключение',
        description: 'Выключение',
        duration: 5
      }
    ]
  },
  {
    id: 10,
    name: 'Цикл 10',
    description: 'Цикл диагностики системы',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Контроль температуры масла',
        description: 'Мониторинг температуры',
        duration: 30,
        operationId: 14
      },
      {
        id: 3,
        title: 'Контроль уровня масла',
        description: 'Проверка уровня',
        duration: 25,
        operationId: 8
      },
      {
        id: 4,
        title: 'Подача масла',
        description: 'Включение подачи масла',
        duration: 20,
        operationId: 7
      },
      {
        id: 5,
        title: 'Выключение',
        description: 'Выключение',
        duration: 5
      }
    ]
  },
  {
    id: 11,
    name: 'Цикл 11',
    description: 'Цикл обкатки оборудования',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Поднятие штока',
        description: 'Тестовый прогон',
        duration: 45,
        operationId: 1
      },
      {
        id: 3,
        title: 'Опускание штока',
        description: 'Плавная остановка',
        duration: 10,
        operationId: 2
      },
      {
        id: 4,
        title: 'Выключение',
        description: 'Выключение',
        duration: 5
      }
    ]
  },
  {
    id: 12,
    name: 'Цикл 12',
    description: 'Цикл с предварительным нагревом',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Подогрев пресс-формы',
        description: 'Предварительный прогрев',
        duration: 30,
        operationId: 5
      },
      {
        id: 3,
        title: 'Нагнетание давления',
        description: 'Прессование',
        duration: 20,
        operationId: 3
      },
      {
        id: 4,
        title: 'Выключение',
        description: 'Выключение',
        duration: 5
      }
    ]
  },
  {
    id: 13,
    name: 'Цикл 13',
    description: 'Цикл контроля качества',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Контроль уровня масла',
        description: 'Проверка параметров',
        duration: 15,
        operationId: 8
      },
      {
        id: 3,
        title: 'Контроль температуры масла',
        description: 'Сохранение данных',
        duration: 5,
        operationId: 14
      },
      {
        id: 4,
        title: 'Выключение',
        description: 'Выключение',
        duration: 3
      }
    ]
  },
  {
    id: 14,
    name: 'Цикл 14',
    description: 'Автоматический цикл серийного производства',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Рабочий ход',
        description: 'Серийное прессование',
        duration: 35,
        operationId: 10
      },
      {
        id: 3,
        title: 'Опускание штока',
        description: 'Возврат штока',
        duration: 10,
        operationId: 2
      },
      {
        id: 4,
        title: 'Выключение',
        description: 'Выключение',
        duration: 3
      }
    ]
  },
  {
    id: 15,
    name: 'Цикл 15',
    description: 'Экспериментальный цикл',
    actions: [
      {
        id: 1,
        title: 'Запуск станции',
        description: 'Включение',
        duration: 5
      },
      {
        id: 2,
        title: 'Регулировка клапана воздуха',
        description: 'Тестовые параметры',
        duration: 50,
        operationId: 15
      },
      {
        id: 3,
        title: 'Контроль температуры масла',
        description: 'Анализ результатов',
        duration: 15,
        operationId: 14
      },
      {
        id: 4,
        title: 'Выключение',
        description: 'Выключение',
        duration: 5
      }
    ]
  }
];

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
    _cycles: MOCK_CYCLES,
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

    startCycle(): void {
      const cycle = this.selectedCycle;
      if (!cycle) return;

      if (this._cycleStatus === 'completed' || this._cycleStatus === 'error') {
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
