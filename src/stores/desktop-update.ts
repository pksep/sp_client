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
  let notifyOnFinish = false;

  function requestUpdateCheck(): void {
    if (phase.value === 'ready' || phase.value === 'installed') {
      promptOpen.value = true;
      return;
    }
    if (phase.value === 'installing') {
      showMessage('', 'Идёт установка обновления.', 'i');
      return;
    }

    notifyOnFinish = true;
    showMessage(
      '',
      phase.value === 'downloading'
        ? 'Скачивается обновление.'
        : 'Проверяем обновления…',
      'i'
    );
    void checkForUpdate();
  }

  async function checkForUpdate(): Promise<void> {
    if (phase.value !== 'idle') return;

    phase.value = 'checking';
    console.info('Проверка обновлений Smart Press');
    try {
      update.value = await check({ timeout: 30_000 });
      if (!update.value) {
        phase.value = 'idle';
        console.info('Доступных обновлений нет');
        if (notifyOnFinish)
          showMessage('', 'Установлена актуальная версия Smart Press.', 's');
        return;
      }

      phase.value = 'downloading';
      await update.value.download(undefined, { timeout: 600_000 });
      phase.value = 'ready';
      console.info('Обновление готово к установке', version.value);
      if (notifyOnFinish) promptOpen.value = true;
    } catch (error) {
      const message =
        phase.value === 'checking'
          ? 'Не удалось проверить обновления'
          : 'Не удалось скачать обновление';
      await update.value?.close().catch(() => undefined);
      update.value = null;
      phase.value = 'idle';
      console.warn(message, error);
      if (notifyOnFinish) reportError(message, error);
    } finally {
      notifyOnFinish = false;
    }
  }

  async function installUpdate(): Promise<void> {
    const installer = update.value;
    if (!installer || (phase.value !== 'ready' && phase.value !== 'installed'))
      return;

    const needsInstall = phase.value === 'ready';
    phase.value = 'installing';
    console.info('Установка или перезапуск Smart Press', version.value);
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
    requestUpdateCheck,
    installUpdate
  };
});
