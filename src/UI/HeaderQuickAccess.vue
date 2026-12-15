<template>
  <nav
    v-if="groups.length"
    ref="nav"
    aria-label="Быстрый доступ"
    class="quick-access"
    @focusout="onFocusOut"
    @keydown.esc.stop="dismiss"
  >
    <button
      ref="compactToggle"
      aria-controls="header-sections"
      aria-label="Разделы"
      class="quick-access__button quick-access__compact"
      type="button"
      :aria-expanded="compactOpen"
      @click="toggleSections"
    >
      <span class="quick-access__compact-label">Разделы</span>
      <span aria-hidden="true" class="chevron"></span>
    </button>
    <div
      id="header-sections"
      class="quick-access__groups"
      :class="{ open: compactOpen }"
    >
      <div v-for="group in groups" :key="group.id" class="quick-access__group">
        <button
          :id="`header-button-${group.id}`"
          class="quick-access__button"
          type="button"
          :aria-controls="`header-links-${group.id}`"
          :aria-expanded="openGroup === group.id"
          :class="{
            current: group.links.some(item => item.name === route.name)
          }"
          @click="openGroup = openGroup === group.id ? null : group.id"
        >
          {{ group.label }}
          <span aria-hidden="true" class="chevron"></span>
        </button>
        <div
          v-show="openGroup === group.id"
          :id="`header-links-${group.id}`"
          class="quick-access__links"
        >
          <template v-for="item in group.links" :key="item.name">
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
              @click.capture="handleManualLink($event, item.name)"
              @click="close"
              >{{ item.label }}</RouterLink
            >
          </template>
          <template v-if="group.id === 'other' && desktop">
            <button
              class="quick-access__link"
              type="button"
              @click="checkUpdates"
            >
              Проверить обновления
            </button>
            <button class="quick-access__link" type="button" @click="showLogs">
              Открыть папку с логами
            </button>
          </template>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { openManualMode } from '@/router/modules/manual-entry';
import { observerRoutes } from '@/components/Users/constants/roles';
import { useAuthStore } from '@/stores/auth';
import { useSystemSettingsStore } from '@/stores/system-settings';
import { useDesktopUpdateStore } from '@/stores/desktop-update';
import { isDesktopApp, openLogFolder } from '@/utils/desktop';
import { showMessage } from '@/utils';

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const settings = useSystemSettingsStore();
const updates = useDesktopUpdateStore();
const desktop = isDesktopApp();
const sections = [
  { id: 'modes', label: 'Режимы', routes: ['manual-mode', 'auto-mode'] },
  {
    id: 'analytics',
    label: 'Аналитика',
    routes: ['monitoring', 'storage', 'observer-mode', 'action-history']
  },
  { id: 'other', label: 'Остальное', routes: [] }
];

const groups = computed(() =>
  sections
    .map(({ id, label, routes }) => ({
      id,
      label,
      links: routes
        .filter(name => router.hasRoute(name))
        .flatMap(name => {
          const { meta } = router.resolve({ name });
          if (
            auth.isObserver
              ? !observerRoutes.has(name)
              : meta.requiresAdmin && !auth.isAdmin
          )
            return [];

          return [
            {
              name,
              label: String(meta.title),
              disabled: Boolean(
                meta.workMode &&
                  settings.getWorkMode &&
                  meta.workMode !== settings.getWorkMode
              )
            }
          ];
        })
    }))
    .filter(group => group.links.length || (desktop && group.id === 'other'))
);

const nav = ref<HTMLElement | null>(null);
const compactToggle = ref<HTMLButtonElement | null>(null);
const openGroup = ref<string | null>(null);
const compactOpen = ref(false);

function handleManualLink(event: MouseEvent, name: string): void {
  if (
    name !== 'manual-mode' ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  ) return;

  event.preventDefault();
  void openManualMode(router);
}

function close(): void {
  openGroup.value = null;
  compactOpen.value = false;
}

function checkUpdates(): void {
  close();
  updates.requestUpdateCheck();
}

async function showLogs(): Promise<void> {
  close();
  try {
    await openLogFolder();
  } catch (error) {
    console.error('Не удалось открыть папку с логами', error);
    showMessage('', 'Не удалось открыть папку с логами.', 'e');
  }
}

function toggleSections(): void {
  openGroup.value = null;
  compactOpen.value = !compactOpen.value;
}

function dismiss(): void {
  if (openGroup.value) {
    document.getElementById(`header-button-${openGroup.value}`)?.focus();
    openGroup.value = null;
  } else if (compactOpen.value) {
    close();
    compactToggle.value?.focus();
  }
}

function onFocusOut(event: FocusEvent): void {
  if (!nav.value?.contains(event.relatedTarget as Node | null)) close();
}

function onPointerDown(event: PointerEvent): void {
  if (!nav.value?.contains(event.target as Node)) close();
}

watch(() => route.fullPath, close);

onMounted((): void => {
  document.addEventListener('pointerdown', onPointerDown);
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
.quick-access,
.quick-access__group {
  position: relative;
}
.quick-access {
  flex: none;
}
.quick-access__groups {
  display: flex;
  gap: 2px;
}

.quick-access__button,
.quick-access__link {
  display: flex;
  align-items: center;
  gap: 8px;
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
.quick-access__button,
button.quick-access__link {
  cursor: pointer;
}
.quick-access__button:hover,
.quick-access__button[aria-expanded='true'],
.quick-access__link:not([aria-disabled]):hover {
  background: var(--background-light-color, #f2f4f7);
}
.quick-access__button.current,
.quick-access__link.router-link-exact-active {
  color: var(--text-link) !important;
  background: var(--table-surface-header, #f2f7ff);
}
.quick-access__link[aria-disabled] {
  color: var(--text-disabled, #989da6);
}
.quick-access__button:focus-visible,
.quick-access__link:focus-visible {
  outline: 2px solid var(--text-link);
  outline-offset: -2px;
}
.quick-access__links {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  display: grid;
  min-width: max-content;
  padding: 4px;
  border: 1px solid var(--surface-disabled, #e7e7e7);
  border-radius: 6px;
  background: var(--white, white);
  box-shadow: 0 4px 14px rgb(0 0 0 / 10%);
}
.quick-access__link {
  height: 32px;
}
.quick-access__compact {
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
[aria-expanded='true'] > .chevron {
  transform: translateY(3px) rotate(225deg);
}

@media (max-width: 720px) {
  .quick-access__compact {
    display: flex;
  }
  .quick-access__groups {
    display: none;
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    width: max-content;
    min-width: 174px;
    padding: 4px;
    border: 1px solid var(--surface-disabled, #e7e7e7);
    border-radius: 6px;
    background: var(--white, white);
    box-shadow: 0 4px 14px rgb(0 0 0 / 10%);
  }
  .quick-access__groups.open {
    display: grid;
  }
  .quick-access__group > .quick-access__button {
    width: 100%;
    height: 34px;
    justify-content: space-between;
  }
  .quick-access__links {
    position: static;
    padding: 0 0 0 10px;
    border: 0;
    box-shadow: none;
  }
}
@media (max-width: 420px) {
  .quick-access__compact-label,
  .quick-access__compact .chevron {
    display: none;
  }
  .quick-access__compact::before {
    content: '•••';
  }
}
</style>
