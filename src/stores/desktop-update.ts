import { computed, ref, shallowRef } from 'vue';
import { defineStore } from 'pinia';
import { check, type Update } from '@tauri-apps/plugin-updater';
import { restartAfterUpdate } from '@/utils/desktop';
import { showMessage } from '@/utils';

type UpdatePhase =
  | 'idle'
  | 'checking'
  | 'downloading'
  | 'ready'
  | 'installing'
  | 'installed';

function reportError(message: string, error: unknown): void {
  const detail = error instanceof Error ? error.message : String(error);
  showMessage('', `${message}. ${detail}`, 'e');
}

export const useDesktopUpdateStore = defineStore('desktop-update', () => {
  const phase = ref<UpdatePhase>('idle');
  const promptOpen = ref(false);
  const update = shallowRef<Update | null>(null);
  const version = computed(() => update.value?.version ?? '');

  async function checkForUpdate(): Promise<void> {
    if (phase.value === 'ready' || phase.value === 'installed') {
      promptOpen.value = true;
      return;
    }
    if (phase.value !== 'idle') return;

    phase.value = 'checking';
    try {
      update.value = await check({ timeout: 30_000 });
      if (!update.value) {
        phase.value = 'idle';
        return;
      }

      phase.value = 'downloading';
      await update.value.download(undefined, { timeout: 600_000 });
      phase.value = 'ready';
      promptOpen.value = true;
    } catch (error) {
      const message =
        phase.value === 'checking'
          ? 'Не удалось проверить обновления'
          : 'Не удалось скачать обновление';
      await update.value?.close().catch(() => undefined);
      update.value = null;
      phase.value = 'idle';
      console.warn(message, error);
    }
  }

  async function installUpdate(): Promise<void> {
    const installer = update.value;
    if (!installer || (phase.value !== 'ready' && phase.value !== 'installed'))
      return;

    const needsInstall = phase.value === 'ready';
    phase.value = 'installing';
    promptOpen.value = false;
    if (needsInstall) {
      try {
        await installer.install();
      } catch (error) {
        phase.value = 'ready';
        reportError('Не удалось установить обновление', error);
        promptOpen.value = true;
        return;
      }
      await installer.close().catch(() => undefined);
    }

    try {
      await restartAfterUpdate();
    } catch (error) {
      phase.value = 'installed';
      reportError(
        'Обновление установлено. Не удалось перезапустить Smart Press',
        error
      );
      promptOpen.value = true;
    }
  }

  return {
    phase,
    version,
    promptOpen,
    checkForUpdate,
    installUpdate
  };
});
