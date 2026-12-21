<template>
  <div aria-label="Управление окном" class="window-controls" role="group">
    <button
      aria-label="Свернуть"
      title="Свернуть"
      type="button"
      @click="run('minimize')"
    >
      <span aria-hidden="true" class="glyph glyph--minimize"></span>
    </button>
    <button
      type="button"
      :aria-label="sizeLabel"
      :title="sizeLabel"
      @click="run('toggleMaximize')"
    >
      <span
        aria-hidden="true"
        :class="['glyph', maximized ? 'glyph--restore' : 'glyph--maximize']"
      ></span>
    </button>
    <button
      aria-label="Закрыть окно"
      class="close"
      title="Закрыть окно"
      type="button"
      @click="run('close')"
    >
      <span aria-hidden="true" class="glyph glyph--close"></span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { showMessage } from '@/utils';

const appWindow = getCurrentWindow();
const maximized = ref(false);
const sizeLabel = computed(() =>
  maximized.value ? 'Восстановить размер' : 'Развернуть'
);

async function syncSize(): Promise<void> {
  maximized.value = await appWindow.isMaximized();
}

async function run(
  action: 'minimize' | 'toggleMaximize' | 'close'
): Promise<void> {
  try {
    await appWindow[action]();
    if (action === 'toggleMaximize') await syncSize();
  } catch {
    showMessage('', 'Не удалось изменить состояние окна', 'e');
  }
}

onMounted((): void => {
  void syncSize();
  window.addEventListener('resize', syncSize);
});

onBeforeUnmount((): void => {
  window.removeEventListener('resize', syncSize);
});
</script>

<style scoped>
.window-controls {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  padding-inline: 6px;
  border-inline-start: 1px solid var(--border-light, #e6e9ed);
}

.window-controls button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-light-color);
}

.window-controls button:is(:hover, :focus-visible) {
  color: var(--text-brand);
  background: var(--background-light-color);
}

@media (max-width: 600px) {
  .window-controls {
    padding-inline: 2px;
  }
  .window-controls button {
    width: 27px;
  }
}

.window-controls .close:is(:hover, :focus-visible) {
  color: white;
  background: #c42b1c;
}

.glyph {
  position: relative;
  display: block;
  width: 12px;
  height: 12px;
  box-sizing: border-box;
}

.glyph--minimize {
  height: 0;
  border-top: 1.5px solid currentColor;
}

.glyph--maximize {
  border: 1.5px solid currentColor;
}

.glyph--restore::before,
.glyph--restore::after {
  content: '';
  position: absolute;
  width: 9px;
  height: 9px;
  box-sizing: border-box;
  border: 1.5px solid currentColor;
}

.glyph--restore::before {
  top: 0;
  right: 0;
  border-bottom: 0;
  border-left: 0;
}

.glyph--restore::after {
  bottom: 0;
  left: 0;
}

.glyph--close::before,
.glyph--close::after {
  content: '';
  position: absolute;
  inset: 50% -1px auto;
  border-top: 1.5px solid currentColor;
  transform: rotate(45deg);
}

.glyph--close::after {
  transform: rotate(-45deg);
}
</style>
