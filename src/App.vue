<template>
  <div :inert="connectionStore.isBlocking ? true : undefined">
    <PushNotification :is-not-app="state.renderApplication" />
    <div v-if="state.renderApplication" id="nav">
      <HeadersNav @exit="unAuth" />
      <UserActionNotificationsVue />
      <div class="container">
        <YBreadCrumbs
          v-if="breadcrumbs"
          :key="route.path"
          :items="breadcrumbs"
          @click="routesSelect"
        />
        <Suspense>
          <template #default>
            <router-view />
          </template>
          <template #fallback>
            <Loader />
          </template>
        </Suspense>
      </div>
    </div>
    <template v-if="!state.renderApplication">
      <Authorization />
    </template>
  </div>
  <BackendConnectionOverlay
    v-if="connectionStore.isBlocking"
    :has-been-online="connectionStore.hasBeenOnline"
    :status="connectionStore.status"
  />
</template>
<script setup lang="ts">
import '@/assets/style/style.css';
import HeadersNav from '@/UI/HeaderNav.vue';
import Authorization from '@/views/Authorization';
import { computed, onBeforeUnmount, onMounted, reactive } from 'vue';
import UserActionNotificationsVue from '@/UI/UserActionNotifications';
import PushNotification from '@/UI/PushNotification';
import { useAuthStore } from '@/stores/auth';
import { RouteLocation, useRoute, useRouter } from 'vue-router';
import { BreadcrumbsType } from '@/UI/types/breadcrumbs';
import { useNavigationStore } from './stores/navigation';
import { useGlobalStore } from '@/stores/global';
import { closeActiveWorkModeSession } from '@/router/index';
import BackendConnectionOverlay from '@/UI/BackendConnectionOverlay.vue';
import { useBackendConnectionStore } from '@/stores/backend-connection';
import { showMessage } from '@/utils';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const navigationStore = useNavigationStore();
const globalStore = useGlobalStore();
const connectionStore = useBackendConnectionStore();

onMounted(() => connectionStore.start());
onBeforeUnmount(() => connectionStore.stop());

const state = reactive({
  renderApplication: computed(
    () => authStore.getAuth && route.path !== '/oidc'
  ),
  isCollapsed: computed(() => globalStore.getCollapsedMenu)
});

const breadcrumbs = computed<BreadcrumbsType>(() => getBreadCrumbs(route));

const getBreadCrumbs = (route: RouteLocation): BreadcrumbsType => {
  const routesWithBreadcrumbs = route.matched.filter(m => m.meta?.title);

  const firstItem = {
    title: 'Главная',
    path: '/'
  };
  if (route.path === '/') {
    const defaultItem = [firstItem];
    return defaultItem;
  }

  const items = routesWithBreadcrumbs.map(route => ({
    title: route.meta.title,
    path: route.path
  }));

  const result = [firstItem, ...items];
  navigationStore.setCacheBreadcrumbs(result);

  return result;
};

const routesSelect = item => {
  router.push(item);
};

const unAuth = async (): Promise<void> => {
  try {
    await closeActiveWorkModeSession();
    await authStore.logout();
    await router.push('/');
  } catch (error) {
    showMessage(
      '',
      error instanceof Error ? error.message : 'Не удалось завершить сеанс',
      'e'
    );
  }
};
</script>

<style src="@vueform/multiselect/themes/default.css"></style>
<style>
.btn-sub-group {
  display: flex;
  gap: 10px;
}

h3 {
  font-weight: unset;
  font-size: 21px;
}

.operation-block {
  display: flex;
  flex-wrap: wrap;
}

table {
  border: 1px solid #d3d3d3;
  border-collapse: collapse;
  font-size: 16px;
}

th {
  border: 1px solid #d3d3d3;
  padding: 6px;
}

td {
  border: 1px solid #d3d3d3;
  padding: 5px;
  white-space: pre-wrap;
}

option {
  white-space: pre-wrap;
}

button {
  cursor: pointer;
  height: 25px;
  padding: 5px;
  border-radius: 5px;
  border: 1px solid #d3d3d3;
}

a {
  text-decoration: none;
  color: #000 !important;
}

.container {
  margin-left: 15px;
  margin-right: 15px;
}

.block {
  padding: 20px;
  border-radius: 5px;
  background-color: var(--background-light-color);
}

input {
  border-radius: 5px;
  border: 1px solid #d3d3d3;
  padding: 5px;
  width: max-content;
}

input[type='checkbox'] {
  padding: 0;
}

.fullName-yui-kit {
  z-index: 10 !important;
}
</style>
