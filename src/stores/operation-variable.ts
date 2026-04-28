import { defineStore } from 'pinia';
import type { IOperation, IOperationVariable } from './interfaces/operation';
import type { IVariable } from './interfaces/variable';

const normalizeVariable = (
  variable: Omit<IVariable, 'id'>
): Omit<IVariable, 'id'> => {
  const normalized: Omit<IVariable, 'id'> = {
    ...variable,
    fieldType: variable.fieldType ?? 'Number',
    unit: variable.unit ?? 'none',
    minValue: variable.minValue ?? null,
    maxValue: variable.maxValue ?? null,
    targetMechanism: variable.targetMechanism ?? 'none'
  };

  if (normalized.fieldType === 'Boolean') {
    normalized.unit = 'none';
    normalized.minValue = null;
    normalized.maxValue = null;
    normalized.targetMechanism = 'none';
    return normalized;
  }

  if (normalized.fieldType === 'Number') {
    normalized.minValue =
      normalized.minValue === null ? null : Math.round(normalized.minValue);
    normalized.maxValue =
      normalized.maxValue === null ? null : Math.round(normalized.maxValue);
  }

  if (normalized.unit !== 'tons') {
    normalized.targetMechanism = 'none';
  }

  if (
    normalized.minValue !== null &&
    normalized.maxValue !== null &&
    normalized.minValue > normalized.maxValue
  ) {
    normalized.maxValue = normalized.minValue;
  }

  return normalized;
};

type ILegacyOperation = Omit<
  IOperation,
  'resultVariables' | 'characteristicVariables'
> & {
  variables: IOperation['resultVariables'];
};

const MOCK_OPERATION_CHARACTERISTICS: Record<number, IOperationVariable[]> = {
  1: [
    {
      name: 'Скорость штока',
      description: 'Плановая скорость перемещения штока',
      registerAddress: 41001,
      value: 18,
      editable: true
    },
    {
      name: 'Верхний предел',
      description: 'Целевая верхняя позиция штока',
      registerAddress: 41002,
      value: 120,
      editable: true
    }
  ],
  2: [
    {
      name: 'Нижний предел',
      description: 'Целевая нижняя позиция штока',
      registerAddress: 41003,
      value: 0,
      editable: true
    }
  ],
  3: [
    {
      name: 'Целевое давление',
      description: 'Уставка давления для нагнетания',
      registerAddress: 41010,
      value: 210,
      editable: true
    },
    {
      name: 'Скорость набора',
      description: 'Интенсивность роста давления',
      registerAddress: 41011,
      value: 12,
      editable: true
    }
  ],
  4: [
    {
      name: 'Скорость сброса',
      description: 'Интенсивность снижения давления',
      registerAddress: 41012,
      value: 8,
      editable: true
    }
  ],
  5: [
    {
      name: 'Целевая температура',
      description: 'Рабочая температура пресс-формы',
      registerAddress: 41020,
      value: 180,
      editable: true
    }
  ],
  8: [
    {
      name: 'Минимальный уровень',
      description: 'Порог допустимого уровня масла',
      registerAddress: 41030,
      value: 35,
      editable: true
    }
  ],
  10: [
    {
      name: 'Целевое усилие',
      description: 'Уставка усилия прессования',
      registerAddress: 41040,
      value: 250,
      editable: true
    },
    {
      name: 'Время выдержки',
      description: 'Продолжительность основного воздействия',
      registerAddress: 41041,
      value: 16,
      editable: true
    }
  ],
  13: [
    {
      name: 'Время выдержки',
      description: 'Плановая выдержка под давлением',
      registerAddress: 41050,
      value: 25,
      editable: true
    }
  ],
  14: [
    {
      name: 'Допустимая температура',
      description: 'Верхняя граница температуры масла',
      registerAddress: 41060,
      value: 65,
      editable: true
    }
  ]
};

const LEGACY_MOCK_OPERATIONS: ILegacyOperation[] = [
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

const MOCK_OPERATIONS: IOperation[] = LEGACY_MOCK_OPERATIONS.map(
  ({ variables, ...operation }) => ({
    ...operation,
    resultVariables: variables,
    characteristicVariables:
      MOCK_OPERATION_CHARACTERISTICS[operation.id]?.map(variable => ({
        ...variable
      })) ?? []
  })
);

const MOCK_VARIABLES: IVariable[] = [
  {
    id: 1,
    name: 'Давление в системе',
    description: 'Текущее давление в гидросистеме',
    registerAddress: 40001,
    fieldType: 'Number',
    unit: 'bar',
    minValue: null,
    maxValue: null,
    targetMechanism: 'none'
  },
  {
    id: 2,
    name: 'Температура масла',
    description: 'Температура рабочей жидкости',
    registerAddress: 40002,
    fieldType: 'Float',
    unit: 'none',
    minValue: null,
    maxValue: null,
    targetMechanism: 'none'
  },
  {
    id: 3,
    name: 'Положение штока',
    description: 'Текущая позиция штока пресса',
    registerAddress: 40003,
    fieldType: 'Number',
    unit: 'tons',
    minValue: 0,
    maxValue: 150,
    targetMechanism: 'rod'
  },
  {
    id: 4,
    name: 'Усилие прессования',
    description: 'Текущее усилие прессования',
    registerAddress: 40004,
    fieldType: 'Float',
    unit: 'tons',
    minValue: 0,
    maxValue: 300,
    targetMechanism: 'bath'
  },
  {
    id: 5,
    name: 'Скорость траверсы',
    description: 'Скорость перемещения траверсы',
    registerAddress: 40005,
    fieldType: 'Float',
    unit: 'none',
    minValue: 0,
    maxValue: 10,
    targetMechanism: 'none'
  },
  {
    id: 6,
    name: 'Уровень масла',
    description: 'Уровень масла в баке',
    registerAddress: 40006,
    fieldType: 'Number',
    unit: 'none',
    minValue: 0,
    maxValue: 100,
    targetMechanism: 'none'
  },
  {
    id: 7,
    name: 'Расход масла',
    description: 'Объёмный расход рабочей жидкости',
    registerAddress: 40007,
    fieldType: 'Float',
    unit: 'none',
    minValue: 0,
    maxValue: null,
    targetMechanism: 'none'
  },
  {
    id: 8,
    name: 'Время цикла',
    description: 'Длительность текущего цикла прессования',
    registerAddress: 40008,
    fieldType: 'Number',
    unit: 'seconds',
    minValue: 0,
    maxValue: null,
    targetMechanism: 'none'
  },
  {
    id: 9,
    name: 'Позиция клапана',
    description: 'Позиция регулирующего клапана',
    registerAddress: 40020,
    fieldType: 'Number',
    unit: 'percent',
    minValue: null,
    maxValue: null,
    targetMechanism: 'none'
  },
  {
    id: 10,
    name: 'Давление воздуха',
    description: 'Давление воздуха в системе',
    registerAddress: 40007,
    fieldType: 'Boolean',
    unit: 'none',
    minValue: null,
    maxValue: null,
    targetMechanism: 'none'
  },
  {
    id: 11,
    name: 'Давление системы',
    description: 'Текущее давление в гидросистеме',
    registerAddress: 40010,
    fieldType: 'Float',
    unit: 'bar',
    minValue: 0,
    maxValue: null,
    targetMechanism: 'none'
  },
  {
    id: 12,
    name: 'Скорость штока',
    description: 'Плановая скорость перемещения штока',
    registerAddress: 41001,
    fieldType: 'Float',
    unit: 'mmps',
    minValue: 0,
    maxValue: null,
    targetMechanism: 'rod'
  },
  {
    id: 13,
    name: 'Верхний предел',
    description: 'Целевая верхняя позиция штока',
    registerAddress: 41002,
    fieldType: 'Number',
    unit: 'mm',
    minValue: 0,
    maxValue: null,
    targetMechanism: 'rod'
  },
  {
    id: 14,
    name: 'Целевое давление',
    description: 'Уставка давления для нагнетания',
    registerAddress: 41010,
    fieldType: 'Float',
    unit: 'bar',
    minValue: 0,
    maxValue: null,
    targetMechanism: 'none'
  },
  {
    id: 15,
    name: 'Скорость набора',
    description: 'Интенсивность роста давления',
    registerAddress: 41011,
    fieldType: 'Float',
    unit: 'percent',
    minValue: 0,
    maxValue: 100,
    targetMechanism: 'none'
  },
  {
    id: 16,
    name: 'Скорость сброса',
    description: 'Интенсивность снижения давления',
    registerAddress: 41012,
    fieldType: 'Float',
    unit: 'percent',
    minValue: 0,
    maxValue: 100,
    targetMechanism: 'none'
  },
  {
    id: 17,
    name: 'Время выдержки',
    description: 'Плановая выдержка под давлением',
    registerAddress: 41050,
    fieldType: 'Number',
    unit: 'seconds',
    minValue: 0,
    maxValue: null,
    targetMechanism: 'none'
  }
];

interface OperationVariableState {
  _operations: IOperation[];
  _variables: IVariable[];
}

export const useOperationVariableStore = defineStore('operationVariable', {
  state: (): OperationVariableState => ({
    _operations: MOCK_OPERATIONS,
    _variables: MOCK_VARIABLES.map(variable => ({
      id: variable.id,
      ...normalizeVariable(variable)
    }))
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
    setVariables(variables: IVariable[]): void {
      this._variables = variables.map(variable => ({
        id: variable.id,
        ...normalizeVariable(variable)
      }));
    },

    upsertVariable(variable: IVariable): void {
      const index = this._variables.findIndex(item => item.id === variable.id);
      const normalizedVariable = {
        id: variable.id,
        ...normalizeVariable(variable)
      };

      if (index === -1) {
        this._variables.unshift(normalizedVariable);
        return;
      }

      this._variables[index] = normalizedVariable;
    },

    addVariable(variable: Omit<IVariable, 'id'>): IVariable {
      const maxId = this._variables.reduce((max, v) => Math.max(max, v.id), 0);
      const newVar: IVariable = {
        ...normalizeVariable(variable),
        id: maxId + 1
      };
      this._variables.push(newVar);
      return newVar;
    },

    updateVariable(
      id: number,
      data: Partial<Omit<IVariable, 'id'>>
    ): IVariable | null {
      const v = this._variables.find(item => item.id === id);
      if (!v) return null;
      Object.assign(v, normalizeVariable({ ...v, ...data }));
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
