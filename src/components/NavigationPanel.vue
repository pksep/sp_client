<template>
  <div class="rout-nav" data-testid="NavigationPanel-RoutNav">
    <span
      class="home-link tooltip"
      data-testid="NavigationPanel-homeLink-navigateHome"
      @click.stop="router.push('/')"
      @dblclick.stop="clearAllNav"
    >
      <span class="tooltiptext" data-testid="NavigationPanel-homeLink-Tooltip"
        >Кликните 2 раза чтобы очистить все вкладки</span
      >
      <unicon fill="black" icon-style="monochrome" name="house-user" />
    </span>

    <div
      v-for="(nav, inx) in state.getNav"
      :key="nav.id"
      :class="inx == 0 ? 'links link_gradient' : 'links'"
      :data-testid="`NavigationPanel-navLink${nav.id}`"
    >
      <span
        v-if="inx == 0"
        ref="firstSpan"
        class="span_name active-span first_span"
        data-testid="NavigationPanel-navLink-navigateToPath"
        @click="e => pushNavigate(nav.path, inx)"
      >
        {{ nav.name }}
      </span>
      <span
        v-if="inx != 0"
        class="span_name"
        data-testid="NavigationPanel-navLink-navigateToPath"
        @click="e => pushNavigate(nav.path, inx)"
        >{{ nav.name }}</span
      >
      <span
        class="delit"
        data-testid="NavigationPanel-navLink-deletePath"
        @click="delPuth(nav)"
      >
        <unicon fill="red" name="minus-square-full" width="16" />
      </span>
    </div>
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';

const navigationStore = useNavigationStore();
const router = useRouter();

const state = reactive({
  span: null,
  toClick: false,
  getNav: computed(() => navigationStore.getNav)
});
const firstSpan = ref(null);

const pushNavigate = (path, inx) => {
  navigationStore.changeActivePath(inx);
  state.toClick = true;
  router.push(path);
};

const clearAllNav = () => {
  navigationStore.deleteAllNav();
};

const unactiveClass = () => {
  if (state.span) state.span.classList.remove('active-span');

  if (state.span && state.span.parentElement)
    state.span.parentElement.classList.remove('link_gradient');

  if (firstSpan.value)
    firstSpan.value.parentElement.classList.add('link_gradient');
};

const delPuth = nav => {
  if (state.getNav.length < 2) router.push('/');

  navigationStore.delitPathNavigate(nav.path);
  if (state.getNav.length < 0) router.push('/');
};

onMounted(async () => {
  router.beforeEach(async (to, from, next) => {
    next();

    if (!state.toClick) {
      navigationStore.pushPathNavigate(to);
      unactiveClass();
    }
    state.toClick = false;
  });
});
</script>
<style>
.active-span {
  border-bottom: 2px solid #141414;
}

.rout-nav {
  border-bottom: 1px solid #d3d3d3;
  height: 35px;
  display: flex;
  align-items: center;
  float: left;
  margin-top: 10px;
  margin-left: 200px;
  position: fixed;
  width: 100%;
  background: #515151;
  z-index: 5;
}
.rout-nav > span:hover {
  cursor: pointer;
  box-shadow: 11px 3px 10px 1px #e3e3e3;
  border-radius: 30px;
}

.links {
  height: 100%;
  display: flex;
  padding-left: 8px;
  padding-right: 8px;
  align-items: center;
  justify-content: center;
  border-left: 1px solid #d3d3d3;
  background-color: rgb(255, 255, 255);
  user-select: none;
  justify-content: space-between;
}

.links:hover {
  cursor: pointer;
  box-shadow: 11px 3px 10px 1px #e3e3e3;
}

.span_name {
  max-height: 18px;
  width: max-content;
}

.home-link .unicon {
  background-color: rgb(255, 255, 255);
}

.delit {
  font-size: small;
  font-weight: bold;
  margin-top: 3px;
  margin-left: 3px;
  color: #00000073;
}
</style>
