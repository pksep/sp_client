import { RouteRecordRaw } from 'vue-router';

const settingsChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'settings',
    component: () => import('@/views/Settings')
  },
  {
    path: 'operations',
    name: 'operations',
    component: () => import('@/views/Settings/OperationsPage.vue'),
    meta: {
      title: 'Действия'
    }
  },
  {
    path: 'cycles',
    name: 'cycles',
    component: () => import('@/views/Settings/CyclesPage.vue'),
    meta: {
      title: 'Циклы'
    }
  },
  {
    path: 'cycles/editor/:id?',
    name: 'cycles-editor',
    component: () => import('@/views/Settings/CycleEditorPage.vue'),
    meta: {
      title: 'Редактор цикла'
    }
  },
  {
    path: 'test-cycles',
    name: 'test-cycles',
    component: () => import('@/views/Settings/CyclesPage.vue'),
    meta: { title: 'Тестовые циклы', testCycles: true }
  },
  {
    path: 'test-cycles/editor/:id?',
    name: 'test-cycles-editor',
    component: () => import('@/views/Settings/CycleEditorPage.vue'),
    meta: { title: 'Редактор тестового цикла', testCycles: true }
  },
  {
    path: 'manual-mode-editor',
    name: 'manual-mode-configurations',
    component: () =>
      import('@/views/Settings/ManualModeConfigurationsPage.vue'),
    meta: {
      title: 'Конструктор ручного режима'
    }
  },
  {
    path: 'manual-mode-editor/:configurationId',
    name: 'manual-mode-editor',
    component: () => import('@/views/Settings/ManualModeEditorPage.vue'),
    meta: {
      title: 'Конструктор ручного режима'
    }
  },
  {
    path: 'system-messages',
    name: 'system-messages',
    component: () => import('@/views/Settings/SystemMessagesPage.vue'),
    meta: { title: 'Системные сообщения' }
  },
  {
    path: 'emergency-stop',
    name: 'stop-button',
    component: () => import('@/views/Settings/StopButtonPage.vue'),
    meta: { title: 'Аварийный Стоп' }
  },
  {
    path: 'inputs',
    name: 'plc-inputs',
    component: () => import('@/views/Settings/InputsPage.vue'),
    meta: {
      factorySettings: true,
      title: 'Входы ПЛК'
    }
  },
  {
    path: 'sensors',
    name: 'sensors',
    component: () => import('@/views/Settings/SensorsPage.vue'),
    meta: {
      factorySettings: true,
      title: 'Выходы ПЛК'
    }
  },
  {
    path: 'materials/:instance',
    name: 'materials',
    component: () => import('@/views/Settings/MaterialsPage'),
    beforeEnter: (to, from, next) => {
      const instance = to.params.instance;
      switch (instance) {
        case '1':
          to.meta.title = `Базы материалов; материалы для заготовок`;
          break;
        case '2':
          to.meta.title = `Базы материалов; покупные детали`;
          break;
        case '3':
          to.meta.title = `Базы материалов; расходные материалы`;
          break;

        default:
          to.meta.title = `Базы материалов`;
          break;
      }
      next();
    }
  },
  {
    path: 'employee',
    name: 'employee',
    component: () => import('@/views/Settings/UsersPage'),
    meta: {
      title: 'Сотрудники'
    }
  },
  {
    path: 'edizm',
    name: 'edizm',
    component: () => import('@/views/Settings/EdizmPage.vue'),
    meta: {
      title: 'Единицы измерений'
    }
  },
  {
    path: 'basetech',
    name: 'basetech',
    component: () => import('@/views/Settings/BaseTechInvPage'),
    meta: {
      title: 'База непроизводственной техники и инвентаря'
    }
  },
  {
    path: 'baseoborud',
    name: 'baseoborud',
    component: () => import('@/views/Settings/BaseOborud'),
    meta: {
      title: 'База оборудования'
    }
  },
  {
    path: 'diffsklad',
    name: 'diffsklad',
    component: () => import('@/views/Settings/DiffSklad'),
    meta: {
      title: 'Дефицит на складе'
    }
  },
  {
    path: 'instrosn',
    name: 'instrosn',
    component: () => import('@/views/Settings/InstrOsnastPage'),
    meta: {
      title: 'База инструмента и оснастки'
    }
  },

  {
    path: 'opertechproc',
    name: 'opertechproc',
    component: () => import('@/views/Settings/OperationTehPage'),
    meta: {
      title: 'Типы операций'
    }
  },

  {
    path: 'uthetwtime',
    name: 'uthetwtime',
    component: () => import('@/views/Settings/UthetWorkTimePage'),
    meta: {
      title: 'Учет времени'
    }
  },

  {
    path: 'dolznuser',
    name: 'dolznuser',
    component: () => import('@/views/Settings/DolznUser'),
    meta: { title: 'Должности сотрудников' }
  },

  {
    path: 'pricehors',
    name: 'pricehors',
    component: () => import('@/views/Settings/PriceHorsPage'),
    meta: {
      title: 'Стоимость норма-часа'
    }
  },
  {
    path: 'calibration',
    name: 'calibration',
    component: () => import('@/views/Settings/CalibrationPage.vue'),
    meta: {
      title: 'Калибровка'
    }
  },

  {
    path: 'savebasedata',
    name: 'savebasedata',
    component: () => import('@/views/Settings/SaveBaseData'),
    meta: {
      title: 'Сохранение баз данных'
    }
  },
  {
    path: 'control-valve',
    name: 'control-valve',
    component: () => import('@/views/Settings/ControlValvePage.vue'),
    meta: {
      factorySettings: true,
      title: 'Регулировочный клапан'
    }
  },
  {
    path: 'plc',
    name: 'plc',
    component: () => import('@/views/Settings/PlcPage.vue'),
    meta: {
      title: 'ПЛК'
    }
  },
  {
    path: 'variables',
    name: 'variables',
    component: () => import('@/views/Settings/VariablesPage.vue'),
    meta: {
      title: 'Переменные'
    }
  },
  {
    path: 'inputs-outputs',
    name: 'inputs-outputs',
    component: () => import('@/views/Storage/StoragePage.vue'),
    meta: {
      factorySettings: true,
      title: 'Входы/Выходы'
    }
  },
  {
    path: 'schedules',
    name: 'schedules',
    component: () => import('@/views/Settings/SchedulesPage.vue'),
    meta: {
      title: 'Графики'
    }
  },
  {
    path: 'action-history',
    name: 'action-history',
    component: () => import('@/views/Settings/ActionHistoryPage.vue'),
    meta: {
      title: 'История действий'
    }
  }
];

const settingsRoute: RouteRecordRaw = {
  path: '/settings',
  children: settingsChildren,
  meta: {
    title: 'Настройки',
    requiresAdmin: true
  }
};

export default settingsRoute;
