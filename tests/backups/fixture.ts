import { createApp, defineComponent, h } from 'vue';
import { createPinia } from 'pinia';
import Ylibrary, { BreadCrumbs } from '@pksep/yui';
import '@pksep/yui/styles';
import '@fontsource-variable/inter';
import '../../src/assets/style/style.css';
import SaveBaseData from '../../src/views/Settings/SaveBaseData.vue';
import { useAuthStore } from '../../src/stores/auth';
import UserActionNotifications from '../../src/UI/UserActionNotifications.vue';
import { requests, emitStatus, settings } from './backups';

const pinia = createPinia();
const auth = useAuthStore(pinia);
auth.$patch({
  _auth: {
    id: 1,
    role: new URLSearchParams(location.search).has('operator')
      ? 'operator'
      : 'admin'
  }
});
Object.assign(window, { fixture: { requests, emitStatus, settings } });
const Root = defineComponent({
  setup: () => () =>
    h('div', { class: 'preview' }, [
      h(BreadCrumbs, {
        items: [
          { title: 'Главная', path: '/' },
          { title: 'Настройки', path: '/settings' },
          { title: 'Сохранение баз данных', path: '/settings/save-base-data' }
        ]
      }),
      h(SaveBaseData),
      h(UserActionNotifications)
    ])
});
createApp(Root).use(pinia).use(Ylibrary).mount('#app');
