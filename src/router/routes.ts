// Views
import WorkTable from '@/views/WorkTable/WorkTable.vue';

import NotFound from '@/views/UI/NotFound.vue';
import settingsRoute from '@/router/routes/settings/settings';
import { RouteRecordRaw } from 'vue-router';
import profileRoute from '@/router/routes/profile/profile';

import productionRoute from '@/router/routes/production/production';
import scladRoute from '@/router/routes/sclad/sclad';
import issueshipmentRoute from '@/router/routes/issueshipment/issueshipment';
import inventaryRoute from '@/router/routes/inventary/inventary';
import baseProductRoute from '@/router/routes/base-product/base-product';
import equipmentRoute from '@/router/routes/equipment/equipment';
import instrumentRoute from '@/router/routes/instrument/instrument';
import materialRoute from '@/router/routes/material/material';
import getMultyRoute from '@/router/utils/getMultyRoute';
import taskByToperationRoute from '@/router/routes/multy-use/task-by-toperation';
import operationMetallRoute from '@/router/routes/multy-use/operation-metall';
import operationAssemblyRoute from '@/router/routes/multy-use/operation-assembly';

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
        path: 'work-table',
        name: 'work-table',
        component: WorkTable,
        meta: { title: 'План по операциям' }
      },

      getMultyRoute(taskByToperationRoute, 'task-by-toperation'),
      getMultyRoute(operationMetallRoute, 'operation-metall'),
      getMultyRoute(operationAssemblyRoute, 'operation-assemble')
    ]
  },

  {
    path: '/archive',
    name: 'archive',
    component: () => import('@/views/Archive/Archive.vue'),
    meta: { title: 'Архив' }
  },

  {
    path: '/testImg',
    name: 'testImg',
    component: () => import('@/views/TestPages/TestImg.vue'),
    meta: {
      title: 'Тестовая страница изображения'
    }
  },

  {
    path: '/resultworks',
    name: 'resultwork',
    component: () => import('@/views/ResultWork/ResultWork.vue'),
    props: route => ({
      // Фильтр старта даты
      startDate: route.query.startDate,

      // Фильтр окончания даты
      endDate: route.query.endDate,

      // Фильтр ответственных пользователей по id
      responsibleUserIds: route.query.responsibleUserIds,

      // Фильтр типа операции (id)
      typeOperation: route.query.typeOperation,

      // Поисковая строка
      q: route.query.q
    }),
    meta: { title: 'Результаты работы' }
  },

  {
    path: '/filebase',
    name: 'filebase',
    component: () => import('@/views/File/BaseFile.vue'),
    meta: { title: 'База Файлов' }
  },
  {
    path: '/contactbase',
    name: 'contactbase',
    component: () => import('@/views/Contact/BaseContacts.vue'),
    meta: { title: 'База контактов' }
  },
  {
    path: '/companybase',
    name: 'companybase',
    component: () => import('@/views/Company/BaseCompany.vue'),
    meta: { title: 'База компаний' }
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
    path: '/storage',
    name: 'storage',
    component: () => import('@/views/Storage/StoragePage.vue'),
    meta: {
      title: 'Хранилище'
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
  // Профиль
  profileRoute,
  // Производство
  productionRoute,
  // Задачи на отгрузку
  issueshipmentRoute,
  // Склад
  scladRoute,
  // База продукции
  baseProductRoute,
  // База оборудования
  equipmentRoute,
  // База инструмента и оснастки
  instrumentRoute,
  // База техники и инвентаря
  inventaryRoute,
  // База материалов
  materialRoute
];
