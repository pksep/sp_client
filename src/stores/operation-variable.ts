import { defineStore } from 'pinia';
import type { IOperation } from './interfaces/operation';
import type { IVariable } from './interfaces/variable';

const MOCK_OPERATIONS: IOperation[] = [
  {
    id: 1,
    name: 'Поднятие штока',
    description: 'Выдвижение основного штока пресса',
    variables: []
  },
  {
    id: 2,
    name: 'Опускание штока',
    description: 'Возврат штока в исходное положение',
    variables: [
      {
        name: 'Позиция штока',
        description: 'Текущая позиция штока',
        registerAddress: 40001,
        value: 0,
        editable: true
      }
    ]
  },
  {
    id: 3,
    name: 'Нагнетание давления',
    description: 'Повышение давления в гидросистеме',
    variables: [
      {
        name: 'Давление системы',
        description: 'Текущее давление',
        registerAddress: 40010,
        value: 0,
        editable: true
      },
      {
        name: 'Позиция клапана',
        description: 'Позиция регулирующего клапана',
        registerAddress: 40020,
        value: 0,
        editable: true
      }
    ]
  },
  {
    id: 4,
    name: 'Сброс давления',
    description: 'Плавное снижение давления до нуля',
    variables: [
      {
        name: 'Давление системы',
        description: 'Текущее давление',
        registerAddress: 40010,
        value: 0,
        editable: true
      }
    ]
  },
  {
    id: 5,
    name: 'Подогрев пресс-формы',
    description: 'Нагрев пресс-формы до рабочей температуры',
    variables: [
      {
        name: 'Температура формы',
        description: 'Температура пресс-формы',
        registerAddress: 40030,
        value: 0,
        editable: true
      }
    ]
  },
  {
    id: 6,
    name: 'Охлаждение заготовки',
    description: 'Контроль охлаждения детали после формовки',
    variables: []
  },
  {
    id: 7,
    name: 'Подача масла',
    description: 'Включение подачи гидравлического масла',
    variables: [
      {
        name: 'Расход масла',
        description: 'Объёмный расход',
        registerAddress: 40050,
        value: 0,
        editable: true
      }
    ]
  },
  {
    id: 8,
    name: 'Контроль уровня масла',
    description: 'Проверка уровня масла в баке',
    variables: [
      {
        name: 'Уровень масла',
        description: 'Уровень в баке',
        registerAddress: 40060,
        value: 0,
        editable: true
      }
    ]
  },
  {
    id: 9,
    name: 'Быстрый ход вниз',
    description: 'Ускоренное перемещение траверсы вниз',
    variables: []
  },
  {
    id: 10,
    name: 'Рабочий ход',
    description: 'Прессование заготовки с контролем усилия',
    variables: [
      {
        name: 'Давление поршневое',
        description: 'Давление в поршневой полости',
        registerAddress: 40004,
        value: 0,
        editable: true
      },
      {
        name: 'Усилие',
        description: 'Текущее усилие прессования',
        registerAddress: 40005,
        value: 0,
        editable: true
      }
    ]
  },
  {
    id: 11,
    name: 'Поднятие ванны',
    description: 'Подъём ванны закалки к рабочей зоне',
    variables: []
  },
  {
    id: 12,
    name: 'Опускание ванны',
    description: 'Возврат ванны закалки в нижнее положение',
    variables: []
  },
  {
    id: 13,
    name: 'Выдержка под давлением',
    description: 'Удержание давления в течение заданного времени',
    variables: [
      {
        name: 'Давление штоковое',
        description: 'Давление в штоковой полости',
        registerAddress: 40001,
        value: 0,
        editable: true
      }
    ]
  },
  {
    id: 14,
    name: 'Контроль температуры масла',
    description: 'Мониторинг температуры рабочей жидкости',
    variables: [
      {
        name: 'Температура масла',
        description: 'Температура рабочей жидкости',
        registerAddress: 40002,
        value: 0,
        editable: true
      }
    ]
  },
  {
    id: 15,
    name: 'Регулировка клапана воздуха',
    description: 'Установка давления воздуха регулирующим клапаном',
    variables: [
      {
        name: 'Давление воздуха',
        description: 'Давление воздуха в системе',
        registerAddress: 40007,
        value: 0,
        editable: true
      },
      {
        name: 'Позиция клапана',
        description: 'Позиция регулирующего клапана',
        registerAddress: 40008,
        value: 0,
        editable: true
      }
    ]
  }
];

const MOCK_VARIABLES: IVariable[] = [
  {
    id: 1,
    name: 'Давление в системе',
    description: 'Текущее давление в гидросистеме',
    registerAddress: 40001
  },
  {
    id: 2,
    name: 'Температура масла',
    description: 'Температура рабочей жидкости',
    registerAddress: 40002
  },
  {
    id: 3,
    name: 'Положение штока',
    description: 'Текущая позиция штока пресса',
    registerAddress: 40003
  },
  {
    id: 4,
    name: 'Усилие прессования',
    description: 'Текущее усилие прессования',
    registerAddress: 40004
  },
  {
    id: 5,
    name: 'Скорость траверсы',
    description: 'Скорость перемещения траверсы',
    registerAddress: 40005
  },
  {
    id: 6,
    name: 'Уровень масла',
    description: 'Уровень масла в баке',
    registerAddress: 40006
  },
  {
    id: 7,
    name: 'Расход масла',
    description: 'Объёмный расход рабочей жидкости',
    registerAddress: 40007
  },
  {
    id: 8,
    name: 'Время цикла',
    description: 'Длительность текущего цикла прессования',
    registerAddress: 40008
  },
  {
    id: 9,
    name: 'Позиция клапана',
    description: 'Позиция регулирующего клапана',
    registerAddress: 40020
  },
  {
    id: 10,
    name: 'Давление воздуха',
    description: 'Давление воздуха в системе',
    registerAddress: 40007
  }
];

interface OperationVariableState {
  _operations: IOperation[];
  _variables: IVariable[];
}

export const useOperationVariableStore = defineStore('operationVariable', {
  state: (): OperationVariableState => ({
    _operations: MOCK_OPERATIONS,
    _variables: MOCK_VARIABLES
  }),

  getters: {
    allOperations: (state): IOperation[] => state._operations,
    allVariables: (state): IVariable[] => state._variables
  },

  actions: {
    // ─── Operations ────────────────────────────────────────────────────────
    addOperation(operation: Omit<IOperation, 'id'>): IOperation {
      const maxId = this._operations.reduce(
        (max, op) => Math.max(max, op.id),
        0
      );
      const newOp: IOperation = { ...operation, id: maxId + 1 };
      this._operations.push(newOp);
      return newOp;
    },

    updateOperation(
      id: number,
      data: Partial<Omit<IOperation, 'id'>>
    ): IOperation | null {
      const op = this._operations.find(o => o.id === id);
      if (!op) return null;
      Object.assign(op, data);
      return op;
    },

    deleteOperation(id: number): void {
      this._operations = this._operations.filter(op => op.id !== id);
    },

    getOperationById(id: number): IOperation | null {
      return this._operations.find(op => op.id === id) ?? null;
    },

    // ─── Variables ─────────────────────────────────────────────────────────
    addVariable(variable: Omit<IVariable, 'id'>): IVariable {
      const maxId = this._variables.reduce((max, v) => Math.max(max, v.id), 0);
      const newVar: IVariable = { ...variable, id: maxId + 1 };
      this._variables.push(newVar);
      return newVar;
    },

    updateVariable(
      id: number,
      data: Partial<Omit<IVariable, 'id'>>
    ): IVariable | null {
      const v = this._variables.find(item => item.id === id);
      if (!v) return null;
      Object.assign(v, data);
      return v;
    },

    deleteVariable(id: number): void {
      this._variables = this._variables.filter(v => v.id !== id);
    },

    getVariableById(id: number): IVariable | null {
      return this._variables.find(v => v.id === id) ?? null;
    }
  }
});
