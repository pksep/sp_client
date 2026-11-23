import { createApp } from 'vue';
import { createPinia } from 'pinia';
import Ylibrary from '@pksep/yui';
import '@pksep/yui/styles';
import '../../src/assets/style/style.css';
import VariablesPage from '../../src/views/Settings/VariablesPage.vue';
import { mapServerVariable } from '../../src/api/variables';
import { requests } from './server-api';

Object.assign(window, { fixture: { requests, mapServerVariable } });
const mount = () => {
  const app = createApp(VariablesPage);
  app.use(createPinia()).use(Ylibrary).mount('#app');
  return app;
};
let app = mount();
Object.assign(window.fixture, {
  remount: () => {
    app.unmount();
    app = mount();
  }
});
