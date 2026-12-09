<template>
  <BasePage class="backups-page">
    <template #title>Резервные копии</template>

    <template #default>
      <div class="backups-page__layout">
        <section aria-label="Резервные копии" class="backups-page__archive">
          <BaseTable
            :attrs="files"
            :busy="isBusy"
            :loading="isLoadingFiles"
            :selected-file="selectedFile"
            @choose="selectedFile = $event"
            @scroll="loadNextPage"
          />
          <div
            v-if="filesError || isLoadingFiles"
            class="backups-page__list-status"
            role="status"
          >
            <span v-if="filesError" class="backups-page__error">{{
              filesError
            }}</span>
            <span v-else-if="isLoadingFiles">Загрузка...</span>
          </div>

          <div class="backups-page__actions">
            <YButton
              :disabled="!hasAccess || isBusy || isLoading"
              :size="SizesEnum.small"
              @click="createBackup"
            >
              <template #left-icon>
                <YIcon :height="16" :name="IconNameEnum.plus" :width="16" />
              </template>
              Создать копию
            </YButton>
            <YButton
              :disabled="
                !hasAccess || !selectedFile || isBusy || isLoadingFiles
              "
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.secondary"
              @click="askRestore"
            >
              <template #left-icon>
                <YIcon :height="16" :name="IconNameEnum.reset" :width="16" />
              </template>
              Восстановить
            </YButton>
            <YButton
              :disabled="
                !hasAccess || !selectedFile || isBusy || isLoadingFiles
              "
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.secondary"
              @click="askDelete"
            >
              <template #left-icon>
                <YIcon :height="16" :name="IconNameEnum.trash" :width="16" />
              </template>
              Удалить
            </YButton>
          </div>

          <div
            v-if="status.status !== 'idle'"
            aria-live="polite"
            class="backups-page__status"
            role="status"
            :class="{ 'backups-page__status_error': status.status === 'error' }"
          >
            <div class="backups-page__status-title">
              <span>{{ statusTitle }}</span>
              <span v-if="isBusy">{{ status.progress }}%</span>
            </div>
            <p>{{ status.message }}</p>
            <span
              v-if="isRestoreStatus && status.fileName"
              class="backups-page__status-file"
            >
              {{ status.fileName }}
            </span>
            <progress
              v-if="isBusy"
              max="100"
              :aria-label="statusTitle"
              :value="status.progress"
            />
          </div>
        </section>

        <section
          aria-labelledby="backup-settings-title"
          class="backups-page__settings"
        >
          <h2 id="backup-settings-title" class="backups-page__heading">
            Настройки копирования
          </h2>
          <form ref="settingsForm" class="backups-page__form" @submit.prevent>
            <fieldset
              class="backups-page__form-fields"
              :disabled="!hasAccess || isBusy || isSavingSettings"
            >
              <label class="backups-page__toggle-row">
                <span>Ежедневное копирование</span>
                <YToggle
                  v-model="form.enabled"
                  aria-label="Ежедневное копирование"
                  type="large"
                  :disabled="!hasAccess || isBusy || isSavingSettings"
                />
              </label>

              <label class="backups-page__field">
                <span>Время запуска</span>
                <input
                  v-model="form.scheduleTime"
                  aria-label="Время запуска"
                  class="backups-page__time"
                  type="time"
                  required
                  :disabled="
                    !hasAccess || !form.enabled || isBusy || isSavingSettings
                  "
                />
              </label>

              <div class="backups-page__field">
                <span id="backup-location-label">Папка хранения</span>
                <YDropdown
                  aria-labelledby="backup-location-label"
                  class="backups-page__location minor"
                  data-testid="BackupSettings-Location"
                  :default-option="selectedLocationLabel"
                  :disabled="!hasAccess || isBusy || isSavingSettings"
                  :options="locationOptions"
                  :title="selectedLocationLabel"
                  @change="form.destinationKey = $event"
                />
              </div>

              <div class="backups-page__rotation">
                <label class="backups-page__toggle-row">
                  <span>Автоматическая очистка</span>
                  <YToggle
                    v-model="form.rotationEnabled"
                    aria-label="Автоматическая очистка"
                    type="large"
                    :disabled="!hasAccess || isBusy || isSavingSettings"
                  />
                </label>
                <div class="backups-page__retention">
                  <label for="backup-retention">Хранить последних копий</label>
                  <YInputNumber
                    id="backup-retention"
                    v-model="form.retentionMaxFiles"
                    aria-label="Хранить последних копий"
                    class="backups-page__number minor"
                    input-message=""
                    is-integer
                    :disabled="
                      !hasAccess ||
                      !form.rotationEnabled ||
                      isBusy ||
                      isSavingSettings
                    "
                    :max="10000"
                    :min="1"
                    :size="SizesEnum.small"
                  />
                </div>
              </div>

              <div class="backups-page__settings-actions">
                <YButton
                  :disabled="
                    !hasAccess || isSavingSettings || isBusy || isLoading
                  "
                  :size="SizesEnum.small"
                  @click="saveSettings"
                >
                  {{ isSavingSettings ? 'Сохранение...' : 'Сохранить' }}
                </YButton>
                <YButton
                  :disabled="
                    !hasAccess || isBusy || !form.rotationEnabled || isLoading
                  "
                  :size="SizesEnum.small"
                  :type="ButtonTypeEnum.secondary"
                  @click="confirmation = 'rotation'"
                >
                  Очистить сейчас
                </YButton>
              </div>
            </fieldset>
          </form>
        </section>
      </div>

      <ModalConfirm
        v-if="confirmation"
        cancel-label="Отмена"
        :confirm-label="confirmation === 'restore' ? 'Восстановить' : 'Удалить'"
        :open="true"
        @unmount-close="closeConfirmation"
        @unmount-confirm="confirmAction"
      >
        <template #title>
          {{ confirmationTitle }}
        </template>
        <template v-if="confirmation === 'restore'">
          Все текущие данные будут заменены данными из файла «{{
            actionFile?.fileName
          }}». Не закрывайте страницу до завершения восстановления.
        </template>
        <template v-else-if="confirmation === 'rotation'">
          Будут удалены старые копии, созданные этой системой в выбранной папке.
          Останется последних копий: {{ savedRetentionMaxFiles }}.
        </template>
        <template v-else>
          Файл «{{ actionFile?.fileName }}» будет удалён без возможности отмены.
        </template>
      </ModalConfirm>
      <Loader v-if="isLoading" data-testid="SaveBaseData-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import {
  Dropdown as YDropdown,
  ButtonTypeEnum,
  Button as YButton,
  Icon as YIcon,
  IconNameEnum,
  InputNumber as YInputNumber,
  SizesEnum,
  Toggle as YToggle
} from '@pksep/yui';
import type { Socket } from 'socket.io-client';
import backupsApi, {
  createBackupsSocket,
  type BackupFile,
  type BackupFilesPage,
  type BackupLocation,
  type BackupOperationType,
  type BackupSettings,
  type BackupStatusEvent
} from '@/api/backups';
import BasePage from '@/components/BasePage/BasePage.vue';
import BaseTable from '@/components/SaveBaseData/BaseTable.vue';
import { useAuthStore } from '@/stores/auth';
import Loader from '@/UI/Loader.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { showMessage } from '@/utils';

defineOptions({ name: 'SaveBaseData' });
type Confirmation = 'restore' | 'delete' | 'rotation' | null;

const SUCCESS_STATUS_VISIBLE_MS = 5000;
const createIdleStatus = (): BackupStatusEvent => ({
  operationId: null,
  type: null,
  status: 'idle',
  progress: 0,
  message: 'Резервное копирование не выполняется.'
});

const authStore = useAuthStore();
const hasAccess = computed(() => authStore.isAdmin);
const settingsForm = ref<HTMLFormElement | null>(null);
const savedRetentionMaxFiles = ref(30);
const form = reactive({
  enabled: true,
  scheduleTime: '00:00',
  destinationKey: 'default',
  rotationEnabled: false,
  retentionMaxFiles: 30
});
const files = ref<BackupFile[]>([]);
const locations = ref<BackupLocation[]>([]);
const selectedFile = ref<BackupFile | null>(null);
const actionFile = ref<BackupFile | null>(null);
const confirmation = ref<Confirmation>(null);
const isLoading = ref(false);
const isLoadingFiles = ref(false);
const isSavingSettings = ref(false);
const isStartingOperation = ref(false);
const filesError = ref('');
const page = ref(1);
const pageSize = 20;
const totalPages = ref(1);
const status = ref<BackupStatusEvent>(createIdleStatus());
let socket: Socket | null = null;
let statusPoller: ReturnType<typeof setInterval> | null = null;
let successStatusTimer: ReturnType<typeof setTimeout> | null = null;
let ignoredFinishedOperationId: string | null = null;

const isBusy = computed(
  () => status.value.status === 'running' || isStartingOperation.value
);
const isRestoreStatus = computed(() => status.value.type === 'restore');
const locationOptions = computed(() =>
  locations.value.map(location => ({
    key: location.key,
    value: location.available
      ? location.label
      : `${location.label} (недоступна)`,
    disabled: !location.available
  }))
);
const selectedLocationLabel = computed(
  () =>
    locations.value.find(location => location.key === form.destinationKey)
      ?.label ?? 'Выберите папку'
);
const operationTitles: Record<BackupOperationType, string> = {
  backup: 'Создаём резервную копию',
  restore: 'Восстанавливаем данные системы',
  delete: 'Удаляем резервную копию',
  rotation: 'Удаляем устаревшие копии'
};
const statusTitle = computed(() => {
  if (status.value.status === 'error') return 'Операция не выполнена';
  if (status.value.status === 'completed') return 'Операция завершена';
  if (status.value.status === 'running' && status.value.type)
    return operationTitles[status.value.type];
  return 'Система готова';
});
const confirmationTitle = computed(() => {
  if (confirmation.value === 'restore') return 'Восстановить систему';
  if (confirmation.value === 'rotation') return 'Очистить старые копии';
  return 'Удалить резервную копию';
});

const clearSuccessStatusTimer = (): void => {
  if (!successStatusTimer) return;
  clearTimeout(successStatusTimer);
  successStatusTimer = null;
};

const applyStatus = (
  nextStatus: BackupStatusEvent,
  ignoreFinished = false
): void => {
  clearSuccessStatusTimer();
  if (ignoreFinished && nextStatus.status !== 'running') {
    ignoredFinishedOperationId = nextStatus.operationId;
    status.value = createIdleStatus();
    return;
  }
  if (
    nextStatus.status !== 'running' &&
    nextStatus.operationId === ignoredFinishedOperationId
  )
    return;
  if (nextStatus.status === 'running') ignoredFinishedOperationId = null;
  status.value = nextStatus;
  if (nextStatus.status !== 'completed') return;
  const operationId = nextStatus.operationId;
  successStatusTimer = setTimeout(() => {
    if (
      status.value.status === 'completed' &&
      status.value.operationId === operationId
    ) {
      ignoredFinishedOperationId = operationId;
      status.value = createIdleStatus();
    }
    successStatusTimer = null;
  }, SUCCESS_STATUS_VISIBLE_MS);
};

const applySettings = (settings: BackupSettings): void => {
  form.enabled = settings.enabled;
  form.scheduleTime = settings.scheduleTime;
  form.destinationKey = settings.destinationKey;
  form.rotationEnabled = settings.rotationEnabled;
  form.retentionMaxFiles = settings.retentionMaxFiles ?? 30;
  savedRetentionMaxFiles.value = form.retentionMaxFiles;
};

const applyFilesPage = (result: BackupFilesPage, append = false): void => {
  files.value = append ? [...files.value, ...result.items] : result.items;
  page.value = result.page;
  totalPages.value = result.totalPages;
  if (selectedFile.value) {
    const selected = selectedFile.value;
    selectedFile.value =
      files.value.find(
        file =>
          file.destinationKey === selected.destinationKey &&
          file.fileName === selected.fileName
      ) ?? null;
  }
};

const loadFiles = async (append = false): Promise<void> => {
  if (isLoadingFiles.value) return;
  isLoadingFiles.value = true;
  filesError.value = '';
  try {
    applyFilesPage(
      await backupsApi.getFiles(append ? page.value + 1 : 1, pageSize),
      append
    );
  } catch (error) {
    filesError.value = getErrorMessage(
      error,
      'Не удалось загрузить список резервных копий'
    );
    showMessage('', filesError.value, 'e');
  } finally {
    isLoadingFiles.value = false;
  }
};

const loadNextPage = (event: Event): void => {
  const target = event.target as HTMLElement;
  if (
    isBusy.value ||
    isLoading.value ||
    isLoadingFiles.value ||
    page.value >= totalPages.value
  )
    return;
  if (target.scrollHeight - target.scrollTop - target.clientHeight < 80)
    void loadFiles(true);
};

const loadPage = async (): Promise<void> => {
  isLoading.value = true;
  try {
    const [settings, backupLocations, backupFiles, currentStatus] =
      await Promise.all([
        backupsApi.getSettings(),
        backupsApi.getLocations(),
        backupsApi.getFiles(1, pageSize),
        backupsApi.getStatus()
      ]);
    applySettings(settings);
    locations.value = backupLocations;
    applyFilesPage(backupFiles);
    applyStatus(currentStatus, true);
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить резервные копии'),
      'e'
    );
  } finally {
    isLoading.value = false;
  }
};

const saveSettings = async (): Promise<void> => {
  if (
    !hasAccess.value ||
    isBusy.value ||
    isSavingSettings.value ||
    !settingsForm.value?.reportValidity()
  )
    return;
  isSavingSettings.value = true;
  try {
    const updated = await backupsApi.updateSettings({
      enabled: form.enabled,
      scheduleTime: form.scheduleTime,
      destinationKey: form.destinationKey,
      rotationEnabled: form.rotationEnabled,
      retentionMaxFiles: Number(form.retentionMaxFiles),
      retentionDays: null
    });
    applySettings(updated);
    showMessage('', 'Настройки резервного копирования сохранены', 's');
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось сохранить настройки'),
      'e'
    );
  } finally {
    isSavingSettings.value = false;
  }
};

const startOperation = async (
  operation: () => Promise<unknown>,
  fallback: string
): Promise<void> => {
  if (!hasAccess.value || isBusy.value) return;
  isStartingOperation.value = true;
  try {
    await operation();
    const currentStatus = await backupsApi.getStatus();
    const alreadyHandled =
      status.value.operationId === currentStatus.operationId &&
      status.value.status === currentStatus.status;
    applyStatus(currentStatus);
    if (
      !alreadyHandled &&
      (currentStatus.status === 'completed' || currentStatus.status === 'error')
    ) {
      showMessage(
        '',
        currentStatus.message,
        currentStatus.status === 'completed' ? 's' : 'e'
      );
      await loadFiles();
    }
  } catch (error) {
    showMessage('', getErrorMessage(error, fallback), 'e');
  } finally {
    isStartingOperation.value = false;
  }
};

const createBackup = () =>
  startOperation(
    () => backupsApi.create(form.destinationKey),
    'Не удалось запустить создание резервной копии'
  );
const askRestore = (): void => {
  if (!selectedFile.value) return;
  actionFile.value = selectedFile.value;
  confirmation.value = 'restore';
};
const askDelete = (): void => {
  if (!selectedFile.value) return;
  actionFile.value = selectedFile.value;
  confirmation.value = 'delete';
};
const closeConfirmation = (): void => {
  confirmation.value = null;
  actionFile.value = null;
};

const confirmAction = async (): Promise<void> => {
  const file = actionFile.value;
  const action = confirmation.value;
  closeConfirmation();
  if (action === 'rotation') {
    await startOperation(
      () => backupsApi.rotate(form.destinationKey),
      'Не удалось запустить очистку резервных копий'
    );
    return;
  }
  if (!file || !action) return;
  if (action === 'restore') {
    await startOperation(
      () => backupsApi.restore(file.destinationKey, file.fileName),
      'Не удалось запустить восстановление'
    );
    return;
  }
  await startOperation(
    () => backupsApi.delete(file.destinationKey, file.fileName),
    'Не удалось запустить удаление'
  );
};

const onStatus = async (nextStatus: BackupStatusEvent): Promise<void> => {
  const previousStatus = status.value.status;
  const previousOperation = status.value.operationId;
  applyStatus(nextStatus);
  if (
    previousStatus === 'running' &&
    previousOperation === nextStatus.operationId &&
    (nextStatus.status === 'completed' || nextStatus.status === 'error')
  ) {
    showMessage(
      '',
      nextStatus.message,
      nextStatus.status === 'completed' ? 's' : 'e'
    );
    await loadFiles();
  }
};

const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message ? error.message : fallback;

onMounted(async () => {
  await loadPage();
  socket = createBackupsSocket();
  socket.on('backup:status', onStatus);
  socket.connect();
  statusPoller = setInterval(() => {
    if (!isBusy.value) return;
    void backupsApi
      .getStatus()
      .then(onStatus)
      .catch(() => undefined);
  }, 2000);
});

onBeforeUnmount(() => {
  if (statusPoller) clearInterval(statusPoller);
  clearSuccessStatusTimer();
  socket?.off('backup:status', onStatus);
  socket?.disconnect();
});
</script>

<style scoped>
.backups-page__layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 360px);
  align-items: start;
  gap: 30px;
}

.backups-page__archive,
.backups-page__settings {
  min-width: 0;
}

.backups-page__heading {
  display: flex;
  align-items: center;
  gap: 10px;
}

.backups-page__heading {
  min-height: 32px;
  margin: 0;
  color: var(--text-primary);
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
}

.backups-page__list-status {
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 400;
}

.backups-page__list-status {
  min-height: 18px;
  margin: 8px 0 12px;
  line-height: 18px;
}

.backups-page__actions,
.backups-page__settings-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.backups-page__actions {
  align-items: center;
  margin-top: 16px;
}

.backups-page__settings {
  padding: 20px;
  background: var(--white);
}

.backups-page__form-fields {
  display: grid;
  min-width: 0;
  gap: 20px;
  padding: 0;
  margin: 0;
  border: 0;
}

.backups-page__form {
  margin-top: 20px;
}

.backups-page__toggle-row,
.backups-page__retention {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  color: var(--text-primary);
  font-size: 14px;
}

.backups-page__field {
  display: grid;
  min-width: 0;
  gap: 8px;
  color: var(--text-primary);
  font-size: 14px;
}

.backups-page__time {
  box-sizing: border-box;
  width: 100%;
  height: 44px;
  padding: 0 12px;
  background: var(--surface-input-secondary);
  border: 0;
  border-radius: 5px;
  color: var(--text-primary);
  font: inherit;
}

.backups-page__time:focus-visible {
  outline: 1.5px solid var(--primary-color);
}

.backups-page__time:disabled {
  color: var(--text-disabled);
}

.backups-page__location {
  width: 100%;
  min-width: 0;
  --filter-padding: 12px;
}

.backups-page__location :deep(.select-list-yui-kit__current),
.backups-page__location :deep(.select-list-yui-kit__header) {
  min-width: 0;
  max-width: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
}

.backups-page__rotation {
  display: grid;
  gap: 16px;
  padding-top: 20px;
  border-top: 1px solid var(--border-table);
}

.backups-page__number {
  width: 82px;
  flex-shrink: 0;
}

.backups-page__settings-actions {
  padding-top: 4px;
}

.backups-page__status {
  margin-top: 20px;
  font-size: 13px;
  color: var(--text-secondary);
}

.backups-page__status-title {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: var(--text-primary);
  font-weight: 600;
}

.backups-page__status p {
  margin: 6px 0;
}

.backups-page__status-file {
  display: block;
  overflow-wrap: anywhere;
}

.backups-page__status progress {
  width: 100%;
  height: 6px;
  margin-top: 8px;
  accent-color: var(--primary-color);
}

.backups-page__error,
.backups-page__status_error,
.backups-page__status_error .backups-page__status-title {
  color: var(--text-error);
}

@media (max-width: 1000px) {
  .backups-page__layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }

  .backups-page__form {
    max-width: 420px;
  }
}

@media (max-width: 480px) {
  .backups-page__actions > *,
  .backups-page__settings-actions > * {
    flex: 1 1 auto;
    justify-content: center;
  }
}
</style>
