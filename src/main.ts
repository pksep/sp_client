import App from '@/App.vue';
import router from '@/router';
import { createApp } from 'vue';
import Loader from '@/UI/Loader.vue';
import Search from '@/UI/Search.vue';
import i18n from '@/langs/config';
import { $tt } from './utils/translate';
import '@/workers';
import Pagination from '@/UI/Pagination.vue';
import MiniLoader from '@/UI/MiniLoader.vue';
import QuickFilter from '@/UI/QuickFilter.vue';
import Multiselect from '@vueform/multiselect';
import MiniNavigation from '@/UI/MiniNavigation.vue';
import { createPinia } from 'pinia';
import Unicon from '@/utils/unicons';
import { registerComponents } from '@/UI/register-components';
import '@pksep/yui/styles';
import '@fontsource-variable/inter';
import { isServerError } from '@pksep/reqi';
import { showMessage } from '@/utils';

// @ts-ignore
const app = createApp(App);
const piniaStore = createPinia();

// Modificate Translit
app.config.globalProperties.$tt = $tt;

document.documentElement.setAttribute('lang', i18n.global.locale.value);

app.config.warnHandler = (msg, instance, trace) => {
  if (msg.includes('Extraneous non-props attributes')) {
    return;
  }
  console.warn(msg, trace);
};

// глобальная обработка ошибок
// Сработает, если ошибка не была обработана в компоненте
app.config.errorHandler = (err, instance, trace) => {
  // Если это ошибка с сервера 500 кода, то показываем сообщение
  if (isServerError(err)) {
    showMessage('', 'Произошла непредвиденная ошибка на сервере', 'e');
  }

  // Отладочный лог
  console.error(instance?.$options?.__name, '|', trace, '\n', err);
};

app
  .use(piniaStore)
  .use(i18n)
  .use(router)
  .use(registerComponents)
  // @ts-ignore
  .use(Unicon, {
    height: 32,
    width: 32
  })
  // @ts-ignore
  .component('Loader', Loader)
  // @ts-ignore
  .component('Search', Search)
  // @ts-ignore
  .component('MiniLoader', MiniLoader)
  // @ts-ignore
  .component('QuickFilter', QuickFilter)
  // @ts-ignore
  .component('MiniNavigation', MiniNavigation)
  .component('Multiselect', Multiselect)
  // @ts-ignore
  .component('Pagination', Pagination)
  .mount('#app');
