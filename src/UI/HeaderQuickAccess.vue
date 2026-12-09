<template>
  <nav
    ref="nav"
    aria-label="Быстрый доступ"
    class="quick-access"
    @focusout="onFocusOut"
    @keydown.esc="dismiss"
  >
    <button
      ref="toggle"
      aria-controls="header-sections"
      aria-label="Разделы"
      class="quick-access__toggle"
      type="button"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="toggle-label">Разделы</span>
      <span aria-hidden="true" class="chevron"></span>
    </button>
    <div id="header-sections" class="quick-access__links" :class="{ open }">
      <template v-for="item in links" :key="item.name">
        <span
          v-if="item.disabled"
          aria-disabled="true"
          class="quick-access__link"
          title="Недоступно для выбранного режима работы"
          >{{ item.label }}</span
        >
        <RouterLink
          v-else
          class="quick-access__link"
          :to="{ name: item.name }"
          @click="open = false"
          >{{ item.label }}</RouterLink
        >
      </template>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useSystemSettingsStore } from '@/stores/system-settings';

const router = useRouter();
const auth = useAuthStore();
const settings = useSystemSettingsStore();
const sectionNames = [
  'manual-mode',
  'auto-mode',
  'monitoring',
  'equipment-testing',
  'storage'
];

const links = computed(() =>
  sectionNames
    .filter(name => router.hasRoute(name))
    .flatMap(name => {
      const { meta } = router.resolve({ name });
      if (meta.requiresAdmin && !auth.isAdmin) return [];
      const disabled = Boolean(
        meta.workMode &&
          settings.getWorkMode &&
          meta.workMode !== settings.getWorkMode
      );

      return [
        {
          name,
          label: name === 'auto-mode' ? 'Автоматический' : String(meta.title),
          disabled
        }
      ];
    })
);

const nav = ref<HTMLElement | null>(null);
const toggle = ref<HTMLButtonElement | null>(null);
const open = ref(false);

function dismiss(): void {
  if (!open.value) return;
  open.value = false;
  toggle.value?.focus();
}

function onFocusOut(event: FocusEvent): void {
  if (!nav.value?.contains(event.relatedTarget as Node | null))
    open.value = false;
}

function onPointerDown(event: PointerEvent): void {
  if (open.value && !nav.value?.contains(event.target as Node))
    open.value = false;
}

onMounted((): void => {
  document.addEventListener('pointerdown', onPointerDown);
  const route = router.currentRoute.value;
  if (
    route.name &&
    route.name !== 'main' &&
    !route.meta.workMode &&
    !settings.getSettings
  ) {
    void settings.fetchCurrent().catch(() => undefined);
  }
});

onBeforeUnmount((): void => {
  document.removeEventListener('pointerdown', onPointerDown);
});
</script>

<style scoped>
.quick-access {
  position: relative;
  flex: none;
}
.quick-access__links {
  display: flex;
  gap: 2px;
}
.quick-access__link,
.quick-access__toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 9px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
}
a.quick-access__link:hover,
.quick-access__toggle:hover,
.quick-access__toggle[aria-expanded='true'] {
  background: var(--background-light-color, #f2f4f7);
}
.quick-access__link[aria-disabled] {
  color: var(--text-disabled, #989da6);
}
.quick-access__link.router-link-exact-active {
  color: #245bc1 !important;
  background: var(--table-surface-header, #f2f7ff);
}
.quick-access__toggle {
  display: none;
}
.chevron {
  width: 6px;
  height: 6px;
  margin-top: -3px;
  border: solid currentColor;
  border-width: 0 1px 1px 0;
  transform: rotate(45deg);
}
@media (max-width: 900px) {
  .quick-access__toggle {
    display: flex;
  }
  .quick-access__links {
    display: none;
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    min-width: 156px;
    padding: 4px;
    border: 1px solid var(--surface-disabled, #e7e7e7);
    border-radius: 6px;
    background: var(--white, white);
    box-shadow: 0 4px 14px rgb(0 0 0 / 10%);
  }
  .quick-access__links.open {
    display: grid;
  }
  .quick-access__link {
    height: 34px;
  }
}
@media (max-width: 420px) {
  .toggle-label,
  .chevron {
    display: none;
  }
  .quick-access__toggle::before {
    content: '•••';
  }
}
</style>
