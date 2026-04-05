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
  },
  {
    id: 3,
    name: 'Цикл 3',
    description: 'Тестовый цикл калибровки',
    actions: [
      {
        id: 1,
        title: 'Калибровка',
        description: 'Автокалибровка',
        duration: 20
      },
      {
        id: 2,
        title: 'Проверка результатов',
        description: 'Анализ данных',
        duration: 10
      }
    ]
  },
  {
    id: 4,
    name: 'Цикл 4',
    description: 'Ускоренный цикл прессования',
    actions: [
      {
        id: 1,
        title: 'Быстрый ход',
        description: 'Ускоренный режим',
        duration: 8
      },
      {
        id: 2,
        title: 'Прессование',
        description: 'Основная операция',
        duration: 12
      }
    ]
  },
  {
    id: 5,
    name: 'Цикл 5',
    description: 'Цикл формовки',
    actions: [
      {
        id: 1,
        title: 'Формовка',
        description: 'Формирование заготовки',
        duration: 30
      },
      {
        id: 2,
        title: 'Охлаждение',
        description: 'Контроль температуры',
        duration: 15
      }
    ]
  },
  {
    id: 6,
    name: 'Цикл 6',
    description: 'Цикл штамповки листов',
    actions: [
      {
        id: 1,
        title: 'Штамповка',
        description: 'Листовая штамповка',
        duration: 25
      },
      {
        id: 2,
        title: 'Извлечение',
        description: 'Извлечение заготовки',
        duration: 10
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
        title: 'Нагрев',
        description: 'Нагрев пресс-формы',
        duration: 40
      },
      {
        id: 2,
        title: 'Прессование',
        description: 'Горячее прессование',
        duration: 30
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
        title: 'Прессование',
        description: 'Холодное прессование',
        duration: 20
      },
      {
        id: 2,
        title: 'Сброс давления',
        description: 'Плавный сброс',
        duration: 8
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
        title: 'Ступень 1',
        description: 'Низкое давление',
        duration: 10
      },
      {
        id: 2,
        title: 'Ступень 2',
        description: 'Среднее давление',
        duration: 15
      },
      {
        id: 3,
        title: 'Ступень 3',
        description: 'Высокое давление',
        duration: 20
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
        title: 'Диагностика',
        description: 'Проверка узлов',
        duration: 60
      },
      {
        id: 2,
        title: 'Отчёт',
        description: 'Формирование отчёта',
        duration: 5
      }
    ]
  },
  {
    id: 11,
    name: 'Цикл 11',
    description: 'Цикл обкатки оборудования',
    actions: [
      { id: 1, title: 'Обкатка', description: 'Тестовый прогон', duration: 45 },
      {
        id: 2,
        title: 'Остановка',
        description: 'Плавная остановка',
        duration: 10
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
        title: 'Нагрев',
        description: 'Предварительный прогрев',
        duration: 30
      },
      {
        id: 2,
        title: 'Основной цикл',
        description: 'Прессование',
        duration: 20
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
        title: 'Контроль',
        description: 'Проверка параметров',
        duration: 15
      },
      {
        id: 2,
        title: 'Запись результатов',
        description: 'Сохранение данных',
        duration: 5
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
        title: 'Серия',
        description: 'Серийное прессование',
        duration: 35
      },
      {
        id: 2,
        title: 'Контроль качества',
        description: 'Проверка изделий',
        duration: 10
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
        title: 'Эксперимент',
        description: 'Тестовые параметры',
        duration: 50
      },
      {
        id: 2,
        title: 'Анализ',
        description: 'Анализ результатов',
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
      this._cycleStatus = 'error';
      // Только текущее действие (на котором нажали «Стоп») получает статус «Авария»
      const cycle = this.selectedCycle;
      if (cycle) {
        const currentAction = cycle.actions[this._currentActionIndex];
        if (currentAction) {
          this._actionStatuses[currentAction.id] = 'error';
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
