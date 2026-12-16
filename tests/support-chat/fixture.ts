import { createApp, h, type VNode } from 'vue';
import { createPinia } from 'pinia';
import { createRouter, createMemoryHistory } from 'vue-router';
import Ylibrary from '@pksep/yui';
import '@pksep/yui/styles';
import '@fontsource-variable/inter';
import i18n from '../../src/langs/config';
import HeaderNav from '../../src/UI/HeaderNav.vue';
import PushNotification from '../../src/UI/PushNotification.vue';
import '../../src/assets/style/style.css';
import { useAuthStore } from '../../src/stores/auth';
import { useBackendConnectionStore } from '../../src/stores/backend-connection';

/** Изолированная страница собирает настоящий хедер без подключения оборудования. */
const app = createApp({
  setup(): () => VNode {
    const auth = useAuthStore();

    if (!new URLSearchParams(location.search).has('live')) {
      useBackendConnectionStore().handleSuccess();
      auth._auth = {
        id: 17,
        login: 'Оператор',
        role: 'operator',
        token: 'fixture-token'
      };
    }

    return (): VNode =>
      h('main', [
        h(HeaderNav),
        h(PushNotification, { isNotApp: true }),
        h(
          'button',
          {
            'data-testid': 'SupportFixture-SwitchUser',
            style: 'margin-top:80px',
            onClick: (): void => {
              auth._auth = { ...auth._auth, id: 18 };
            }
          },
          'Сменить оператора'
        )
      ]);
  }
});

app
  .use(createPinia())
  .use(i18n)
  .use(Ylibrary)
  .use(
    createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { render: (): VNode => h('div') } }]
    })
  )
  .mount('#app');
