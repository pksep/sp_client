import NotFound from '@/views/UI/NotFound.vue';
import settingsRoute from '@/router/routes/settings/settings';
import { RouteRecordRaw } from 'vue-router';
import profileRoute from '@/router/routes/profile/profile';
import productionRoute from '@/router/routes/production/production';

/**
 * Объект со всеми роутами
 * значения name/path должны быть уникальны, иначе будет кидать на страницу "NotFound"
 */
export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    children: [
      {
        path: '',
        name: 'main',
        component: () => import('@/views/Main/MainPage.vue'),
        meta: { title: 'Главная' }
      },
      {
        path: 'testing',
        name: 'equipment-testing',
        component: () => import('@/views/Main/EquipmentTestingPage.vue'),
        meta: {
          title: 'Тестирование',
          requiresAdmin: true
        }
      }
    ]
  },

  {
    path: '/actions',
    name: 'actions',
    component: () => import('@/views/Settings/Actions.vue'),
    meta: {
      title: 'История действий'
    }
  },
  {
    path: '/monitoring',
    name: 'monitoring',
    component: () => import('@/views/MonitoringPage.vue'),
    meta: { title: 'Мониторинг' }
  },
  {
    path: '/storage',
    name: 'storage',
    component: () => import('@/views/Storage/StorageJournalPage.vue'),
    meta: {
      title: 'Отчёты',
      requiresAdmin: true
    }
  },
  {
    path: '/404',
    name: 'not-found',
    component: NotFound,
    meta: {
      title: 'Страница не найдена'
    }
  },
  {
    path: '/:catchAll(.*)',
    component: NotFound,
    meta: {
      title: 'Страница не найдена'
    }
  },

  // Настройки
  settingsRoute,
  // Производство
  productionRoute,
  // Профиль
  profileRoute
];
