<template>
  <button
    class="header-fullscreen"
    data-testid="Header-Fullscreen"
    type="button"
    :aria-label="label"
    :aria-pressed="fullscreen"
    :title="label"
    :disabled="pending"
    @click="setFullscreen(!fullscreen)"
  >
    <svg aria-hidden="true" height="24" width="24" viewBox="0 0 16 16">
      <path
        fill="currentColor"
        :d="
          fullscreen
            ? 'M6 2h2v5H2V5h4V2zm6 0v3h3v2H9V2h3zM6 14v-3H2V9h6v5H6zm6 0v-2h3V9h-6v5h3z'
            : 'M2 2h5v2H4v3H2V2zm12 0v5h-2V4H9V2h5zM2 14v-5h2v3h3v2H2zm12 0H9v-2h3V9h2v5z'
        "
      />
    </svg>
  </button>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue';
import { invoke } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { EXIT_FULLSCREEN_EVENT, isDesktopApp } from '@/utils/desktop';
import { showMessage } from '@/utils';

const desktop = isDesktopApp();
const fullscreen = ref(false);
const pending = ref(desktop);
const label = computed(() =>
  fullscreen.value ? 'Выйти из полноэкранного режима' : 'На весь экран'
);

function syncBrowser(): void {
  fullscreen.value = document.fullscreenElement === document.documentElement;
}

async function setFullscreen(expand: boolean): Promise<void> {
  if (pending.value || fullscreen.value === expand) return;
  pending.value = true;

  try {
    if (desktop) {
      await invoke('set_report_fullscreen', { expand });
      fullscreen.value = expand;
    } else if (expand) {
      await document.documentElement.requestFullscreen();
      syncBrowser();
    } else {
      await document.exitFullscreen();
      syncBrowser();
    }
  } catch (error) {
    console.error('Полноэкранный режим', error);
    showMessage('', 'Не удалось переключить полноэкранный режим', 'e');
  } finally {
    pending.value = false;
  }
}

function exitFullscreen(): void {
  if (pending.value) {
    watch(pending, exitFullscreen, { once: true });
    return;
  }

  void setFullscreen(false);
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && fullscreen.value && !event.defaultPrevented) {
    event.preventDefault();
    void setFullscreen(false);
  }
}

onMounted(async (): Promise<void> => {
  window.addEventListener(EXIT_FULLSCREEN_EVENT, exitFullscreen);
  if (desktop) {
    window.addEventListener('keydown', onKeydown);
    try {
      fullscreen.value = await getCurrentWindow().isFullscreen();
    } catch (error) {
      console.error('Не удалось определить состояние окна', error);
    } finally {
      pending.value = false;
    }
  } else {
    document.addEventListener('fullscreenchange', syncBrowser);
    syncBrowser();
  }
});

onBeforeUnmount((): void => {
  window.removeEventListener(EXIT_FULLSCREEN_EVENT, exitFullscreen);
  window.removeEventListener('keydown', onKeydown);
  document.removeEventListener('fullscreenchange', syncBrowser);
});
</script>

<style scoped>
.header-fullscreen {
  display: grid;
  place-items: center;
  flex: 0 0 28px;
  height: 28px;
  margin-inline-end: 4px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-light-color);
  cursor: pointer;
}

.header-fullscreen:hover,
.header-fullscreen[aria-pressed='true'] {
  color: var(--text-brand);
}

.header-fullscreen:focus-visible {
  outline: 2px solid var(--text-link);
  outline-offset: 1px;
}
</style>
