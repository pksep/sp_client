<template>
  <BasePage class="backups-page">
    <template #title>Резервные копии</template>

    <template #default>
      <div class="backups-page__content">
        <section class="backups-page__command-bar">
          <div>
            <h2 class="backups-page__heading">Создание резервной копии</h2>
            <p class="backups-page__description">
              Сохранит текущие данные системы в выбранную папку.
            </p>
          </div>
          <YButton
            class="backups-page__primary-action"
            :disabled="!hasAccess || isBusy"
            :size="SizesEnum.small"
            @click="createBackup"
          >
            <template #left-icon>
              <YIcon :height="16" :name="IconNameEnum.plus" :width="16" />
            </template>
            Создать копию сейчас
          </YButton>
        </section>

        <section
          v-if="isBusy"
          aria-live="polite"
          class="backups-page__status"
          :class="[
            `backups-page__status_${status.status}`,
            { 'backups-page__status_restore': isRestoreStatus }
          ]"
        >
          <div class="backups-page__status-icon">
            <YIcon :height="20" :name="statusIcon" :width="20" />
          </div>
          <div class="backups-page__status-content">
            <div class="backups-page__status-title">
              <strong>{{ statusTitle }}</strong>
              <span v-if="isBusy">{{ status.progress }}%</span>
            </div>
            <p>{{ status.message }}</p>
            <span
              v-if="isRestoreStatus && status.fileName"
              class="backups-page__status-file"
            >
              Резервная копия: <strong>{{ status.fileName }}</strong>
            </span>
            <div
              v-if="isBusy"
              aria-valuemax="100"
              aria-valuemin="0"
              class="backups-page__progress"
              role="progressbar"
              :aria-valuenow="status.progress"
            >
              <span :style="{ width: `${status.progress}%` }"></span>
            </div>
          </div>
        </section>

        <section class="backups-page__settings-panel">
          <div class="backups-page__panel-header">
            <div>
              <h2 class="backups-page__heading">Автоматическое создание</h2>
              <p class="backups-page__description">
                Сервер создаёт копию ежедневно по времени устройства.
              </p>
            </div>
          </div>

          <div class="backups-page__setting-row">
            <div class="backups-page__setting-label">
              <strong>Создавать автоматически</strong>
              <span>Одна резервная копия каждый день.</span>
            </div>
            <div class="backups-page__setting-control">
              <YToggle v-model="form.enabled" type="large" />
            </div>
          </div>

          <div class="backups-page__setting-row">
            <div class="backups-page__setting-label">
              <strong>Расписание и место хранения</strong>
              <span>Время указывается по часам сервера.</span>
            </div>
            <div class="backups-page__fields">
              <label class="backups-page__field">
                <span>Время запуска</span>
                <input
                  v-model="form.scheduleTime"
                  class="backups-page__native-input"
                  lang="ru"
                  type="time"
                  :disabled="!form.enabled"
                />
              </label>
              <label class="backups-page__field backups-page__field_wide">
                <span>Папка хранения</span>
                <select
                  v-model="form.destinationKey"
                  class="backups-page__native-input"
                >
                  <option
                    v-for="location in locations"
                    :key="location.key"
                    :disabled="!location.available"
                    :value="location.key"
                  >
                    {{ location.label }}
                    {{ location.available ? '' : '(недоступна)' }}
                  </option>
                </select>
              </label>
            </div>
          </div>

          <div class="backups-page__setting-row">
            <div class="backups-page__setting-label">
              <strong>Автоматическая очистка</strong>
              <span>Удаляются только копии, созданные этой системой.</span>
            </div>
            <div class="backups-page__retention-control">
              <YToggle v-model="form.rotationEnabled" type="large" />
              <span>Хранить последние</span>
              <YInputNumber
                v-model="form.retentionMaxFiles"
                class="backups-page__number minor"
                input-message=""
                :disabled="!form.rotationEnabled"
                :max="10000"
                :min="1"
              />
              <span>копий</span>
              <YButton
                :disabled="!hasAccess || isBusy || !form.rotationEnabled"
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                @click="runRotation"
              >
                Очистить сейчас
              </YButton>
            </div>
          </div>

          <div class="backups-page__settings-actions">
            <YButton
              :disabled="!hasAccess || isSavingSettings"
              :size="SizesEnum.small"
              @click="saveSettings"
            >
              Сохранить настройки
            </YButton>
          </div>
        </section>

        <section class="backups-page__archive">
          <div class="backups-page__archive-header">
            <div>
              <h2 class="backups-page__heading">Архив резервных копий</h2>
              <p class="backups-page__description">
                Всего файлов: {{ totalFiles }}
              </p>
            </div>
            <YButton
              :disabled="isLoadingFiles"
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.outline"
              @click="loadFiles()"
            >
              <template #left-icon>
                <YIcon :height="16" :name="IconNameEnum.reset" :width="16" />
              </template>
              Обновить
            </YButton>
          </div>

          <div
            class="backups-page__table-area"
            :class="{ 'backups-page__table-area_loading': isLoadingFiles }"
          >
            <BaseTable
              :attrs="files"
              :busy="isBusy"
              :disabled="!hasAccess"
              :start-index="(page - 1) * pageSize"
              @delete="askDelete"
              @restore="askRestore"
            />
          </div>

          <div class="backups-page__pagination">
            <div class="backups-page__page-size">
              <label for="backups-page-size">Строк на странице</label>
              <select
                id="backups-page-size"
                class="backups-page__native-input backups-page__page-size-select"
                :value="pageSize"
                @change="changePageSize"
              >
                <option :value="10">10</option>
                <option :value="20">20</option>
                <option :value="50">50</option>
              </select>
            </div>

            <span class="backups-page__range">{{ rangeLabel }}</span>

            <div class="backups-page__page-buttons">
              <YButton
                aria-label="Предыдущая страница"
                class="backups-page__page-arrow"
                :disabled="page <= 1 || isLoadingFiles"
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                @click="setPage(page - 1)"
              >
                <YIcon
                  :height="16"
                  :name="IconNameEnum.chevronLeft"
                  :width="16"
                />
              </YButton>
              <YButton
                v-for="pageNumber in visiblePages"
                :key="pageNumber"
                class="backups-page__page-number"
                :disabled="isLoadingFiles"
                :size="SizesEnum.small"
                :type="
                  pageNumber === page
                    ? ButtonTypeEnum.primary
                    : ButtonTypeEnum.outline
                "
                @click="setPage(pageNumber)"
              >
                {{ pageNumber }}
              </YButton>
              <YButton
                aria-label="Следующая страница"
                class="backups-page__page-arrow"
                :disabled="page >= totalPages || isLoadingFiles"
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                @click="setPage(page + 1)"
              >
                <YIcon
                  :height="16"
                  :name="IconNameEnum.chevronRight"
                  :width="16"
                />
              </YButton>
            </div>
          </div>
        </section>
      </div>

      <ModalConfirm
        v-if="confirmation"
        :confirm-label="confirmation === 'restore' ? 'Восстановить' : 'Удалить'"
        :open="true"
        @unmount-close="closeConfirmation"
        @unmount-confirm="confirmAction"
      >
        <template #title>
          {{
            confirmation === 'restore'
              ? 'Восстановить систему'
              : 'Удалить резервную копию'
          }}
        </template>
        <template v-if="confirmation === 'restore'">
          Все текущие данные будут заменены данными из файла «{{
            actionFile?.fileName
          }}». Не закрывайте страницу до завершения восстановления.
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
  ButtonTypeEnum,
  Button as YButton,
  Icon as YIcon,
  IconNameEnum,
  InputNumber as YInputNumber,
  SizesEnum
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
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { showMessage } from '@/utils';

defineOptions({ name: 'SaveBaseData' });

type Confirmation = 'restore' | 'delete' | null;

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

const form = reactive({
  enabled: true,
  scheduleTime: '00:00',
  destinationKey: 'default',
  rotationEnabled: false,
  retentionMaxFiles: 30
});
const files = ref<BackupFile[]>([]);
const locations = ref<BackupLocation[]>([]);
const actionFile = ref<BackupFile | null>(null);
const confirmation = ref<Confirmation>(null);
const isLoading = ref(false);
const isLoadingFiles = ref(false);
const isSavingSettings = ref(false);
const page = ref(1);
const pageSize = ref(20);
const totalFiles = ref(0);
const totalPages = ref(1);
const status = ref<BackupStatusEvent>(createIdleStatus());
let socket: Socket | null = null;
let statusPoller: ReturnType<typeof setInterval> | null = null;
let successStatusTimer: ReturnType<typeof setTimeout> | null = null;
let ignoredFinishedOperationId: string | null = null;

const isBusy = computed(() => status.value.status === 'running');
const isRestoreStatus = computed(() => status.value.type === 'restore');
const statusIcon = computed<IconNameEnum>(() => {
  if (status.value.status === 'error') return IconNameEnum.alertTriangle;
  if (status.value.status === 'completed') return IconNameEnum.checkbox;
  if (status.value.status === 'running') return IconNameEnum.time;
  return IconNameEnum.info;
});
const operationTitles: Record<BackupOperationType, string> = {
  backup: 'Создаём резервную копию',
  restore: 'Восстанавливаем данные системы',
  delete: 'Удаляем резервную копию',
  rotation: 'Удаляем устаревшие копии'
};
const statusTitle = computed(() => {
  if (status.value.status === 'error') return 'Операция не выполнена';
  if (status.value.status === 'completed') return 'Операция завершена';
  if (status.value.status === 'running' && status.value.type) {
    return operationTitles[status.value.type];
  }
  return 'Система готова';
});
const visiblePages = computed(() => {
  const count = Math.min(5, totalPages.value);
  const start = Math.min(
    Math.max(1, page.value - 2),
    Math.max(1, totalPages.value - count + 1)
  );
  return Array.from({ length: count }, (_, index) => start + index);
});
const rangeLabel = computed(() => {
  if (!totalFiles.value) return 'Нет файлов';
  const from = (page.value - 1) * pageSize.value + 1;
  const to = Math.min(page.value * pageSize.value, totalFiles.value);
  return `${from}–${to} из ${totalFiles.value}`;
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
  ) {
    return;
  }

  if (nextStatus.status === 'running') {
    ignoredFinishedOperationId = null;
  }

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
};

const applyFilesPage = (result: BackupFilesPage): void => {
  files.value = result.items;
  page.value = result.page;
  pageSize.value = result.pageSize;
  totalFiles.value = result.total;
  totalPages.value = result.totalPages;
};

const loadFiles = async (requestedPage = page.value): Promise<void> => {
  isLoadingFiles.value = true;
  try {
    applyFilesPage(await backupsApi.getFiles(requestedPage, pageSize.value));
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить список резервных копий'),
      'e'
    );
  } finally {
    isLoadingFiles.value = false;
  }
};

const loadPage = async (): Promise<void> => {
  isLoading.value = true;
  try {
    const [settings, backupLocations, backupFiles, currentStatus] =
      await Promise.all([
        backupsApi.getSettings(),
        backupsApi.getLocations(),
        backupsApi.getFiles(page.value, pageSize.value),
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
  isSavingSettings.value = true;
  try {
    const updated = await backupsApi.updateSettings({
      enabled: form.enabled,
      scheduleTime: form.scheduleTime,
      destinationKey: form.destinationKey,
      rotationEnabled: form.rotationEnabled,
      retentionMaxFiles: form.retentionMaxFiles,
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
  }
};

const createBackup = () =>
  startOperation(
    () => backupsApi.create(form.destinationKey),
    'Не удалось запустить создание резервной копии'
  );

const runRotation = () =>
  startOperation(
    () => backupsApi.rotate(form.destinationKey),
    'Не удалось запустить очистку резервных копий'
  );

const askRestore = (file: BackupFile): void => {
  actionFile.value = file;
  confirmation.value = 'restore';
};

const askDelete = (file: BackupFile): void => {
  actionFile.value = file;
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

const setPage = async (nextPage: number): Promise<void> => {
  if (nextPage === page.value || nextPage < 1 || nextPage > totalPages.value) {
    return;
  }
  await loadFiles(nextPage);
};

const changePageSize = async (event: Event): Promise<void> => {
  pageSize.value = Number((event.target as HTMLSelectElement).value);
  await loadFiles(1);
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
.backups-page__content {
  display: grid;
  gap: 16px;
}

.backups-page__command-bar,
.backups-page__settings-panel,
.backups-page__archive {
  min-width: 0;
  background: #fff;
  border: 1px solid #cdd3dc;
  border-radius: 5px;
}

.backups-page__command-bar,
.backups-page__panel-header,
.backups-page__archive-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.backups-page__command-bar {
  padding: 18px 20px;
  border-top: 3px solid #2677d9;
}

.backups-page__heading {
  margin: 0;
  color: #181818;
  font-size: 17px;
  font-weight: 700;
}

.backups-page__description {
  margin: 5px 0 0;
  color: #687386;
  font-size: 13px;
  line-height: 1.4;
}

.backups-page__primary-action {
  min-width: 196px;
}

.backups-page__status {
  display: grid;
  min-width: 0;
  grid-template-columns: 42px minmax(0, 1fr);
  gap: 12px;
  padding: 14px 16px;
  color: #384152;
  background: #f5f7fa;
  border: 1px solid #cdd3dc;
  border-left: 4px solid #8290a6;
  border-radius: 4px;
}

.backups-page__status_running {
  background: #f2f7fd;
  border-left-color: #2677d9;
}

.backups-page__status_completed {
  background: #f1f8f4;
  border-left-color: #25854d;
}

.backups-page__status_error {
  background: #fff4f4;
  border-left-color: #c83c3c;
}

.backups-page__status_restore {
  position: fixed;
  z-index: 30;
  right: 24px;
  bottom: 24px;
  width: min(520px, calc(100vw - 48px));
  box-shadow: 0 8px 24px rgb(32 43 58 / 18%);
}

.backups-page__status-icon {
  display: flex;
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 1px solid #d8dde5;
  border-radius: 50%;
}

.backups-page__status-content {
  min-width: 0;
}

.backups-page__status-title {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
}

.backups-page__status-content p {
  margin: 4px 0 0;
  font-size: 13px;
}

.backups-page__status-file {
  display: block;
  margin-top: 5px;
  overflow-wrap: anywhere;
  color: #596273;
  font-size: 12px;
}

.backups-page__progress {
  height: 6px;
  margin-top: 10px;
  overflow: hidden;
  background: #dbe1e9;
  border-radius: 3px;
}

.backups-page__progress span {
  display: block;
  height: 100%;
  background: #2677d9;
  transition: width 0.2s ease;
}

.backups-page__panel-header,
.backups-page__archive-header {
  padding: 16px 20px;
  background: #f4f6f8;
  border-bottom: 1px solid #cdd3dc;
}

.backups-page__setting-row {
  display: grid;
  grid-template-columns: minmax(240px, 0.85fr) minmax(380px, 1.15fr);
  align-items: center;
  gap: 28px;
  padding: 17px 20px;
}

.backups-page__setting-row + .backups-page__setting-row {
  border-top: 1px solid #e1e5eb;
}

.backups-page__settings-actions {
  display: flex;
  justify-content: flex-end;
  padding: 16px 20px;
  background: #f8f9fb;
  border-top: 1px solid #cdd3dc;
}

.backups-page__setting-label {
  display: grid;
  gap: 4px;
  color: #2d3440;
  font-size: 14px;
}

.backups-page__setting-label span {
  color: #687386;
  font-size: 13px;
}

.backups-page__setting-control {
  display: flex;
  justify-content: flex-start;
}

.backups-page__fields,
.backups-page__retention-control {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.backups-page__retention-control {
  flex-wrap: wrap;
  align-items: center;
  color: #414754;
  font-size: 14px;
}

.backups-page__field {
  display: flex;
  min-width: 140px;
  flex-direction: column;
  gap: 7px;
  color: #414754;
  font-size: 13px;
  font-weight: 600;
}

.backups-page__field_wide {
  flex: 1;
}

.backups-page__native-input {
  box-sizing: border-box;
  width: 100%;
  min-height: 40px;
  padding: 0 11px;
  color: #1d2433;
  background: #fff;
  border: 1px solid #b9c1cc;
  border-radius: 4px;
  font: inherit;
}

.backups-page__native-input:disabled {
  color: #8b94a2;
  background: #f0f2f5;
}

.backups-page__number {
  width: 92px;
}

.backups-page__table-area {
  padding: 16px 20px 0;
  transition: opacity 0.15s ease;
}

.backups-page__table-area_loading {
  pointer-events: none;
  opacity: 0.55;
}

.backups-page__pagination,
.backups-page__page-size,
.backups-page__page-buttons {
  display: flex;
  align-items: center;
}

.backups-page__pagination {
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px 18px;
}

.backups-page__page-size {
  gap: 8px;
  color: #596273;
  font-size: 13px;
}

.backups-page__page-size-select {
  width: 72px;
  min-height: 34px;
}

.backups-page__range {
  color: #596273;
  font-size: 13px;
}

.backups-page__page-buttons {
  gap: 5px;
}

.backups-page__page-number,
.backups-page__page-arrow {
  min-width: 34px;
  height: 34px;
  padding: 0 8px;
}

@media (max-width: 900px) {
  .backups-page__setting-row {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .backups-page__fields {
    align-items: stretch;
    flex-direction: column;
  }

  .backups-page__pagination {
    align-items: flex-start;
    flex-wrap: wrap;
  }
}

@media (max-width: 620px) {
  .backups-page__status_restore {
    right: 12px;
    bottom: 12px;
    width: calc(100vw - 24px);
  }

  .backups-page__command-bar,
  .backups-page__panel-header,
  .backups-page__archive-header {
    align-items: stretch;
    flex-direction: column;
  }

  .backups-page__primary-action {
    width: 100%;
  }

  .backups-page__settings-actions > * {
    width: 100%;
  }

  .backups-page__retention-control {
    display: grid;
    grid-template-columns: auto minmax(82px, 1fr) auto;
    align-items: center;
  }

  .backups-page__retention-control > :first-child,
  .backups-page__retention-control > :last-child {
    grid-column: 1 / -1;
  }

  .backups-page__retention-control > :last-child {
    width: 100%;
  }

  .backups-page__pagination {
    flex-direction: column;
  }
}
</style>
