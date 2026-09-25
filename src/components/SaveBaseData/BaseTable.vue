<template>
  <div class="backup-table-wrap">
    <YTableNew class="backup-table">
      <template #head>
        <YHeadTableRowNew class="backup-table__head-row">
          <YTableTh class="backup-table__cell backup-table__index">№</YTableTh>
          <YTableTh class="backup-table__cell backup-table__date">
            Дата создания
          </YTableTh>
          <YTableTh class="backup-table__cell backup-table__name">
            Файл
          </YTableTh>
          <YTableTh class="backup-table__cell backup-table__location">
            Папка
          </YTableTh>
          <YTableTh class="backup-table__cell backup-table__size">
            Размер
          </YTableTh>
          <YTableTh class="backup-table__cell backup-table__actions">
            Действия
          </YTableTh>
        </YHeadTableRowNew>
      </template>

      <template #body>
        <YTableRowNew
          v-for="(file, index) in attrs"
          :key="`${file.destinationKey}:${file.fileName}`"
          class="backup-table__row"
        >
          <YTableTd class="backup-table__cell backup-table__index">
            {{ startIndex + index + 1 }}
          </YTableTd>
          <YTableTd class="backup-table__cell backup-table__date">
            {{ formatDate(file.createdAt) }}
          </YTableTd>
          <YTableTd class="backup-table__cell backup-table__name">
            <span class="backup-table__file-name">{{ file.fileName }}</span>
            <span class="backup-table__source">
              {{ file.managed ? 'Создан системой' : 'Добавлен вручную' }}
            </span>
          </YTableTd>
          <YTableTd class="backup-table__cell backup-table__location">
            {{ file.destinationLabel }}
          </YTableTd>
          <YTableTd class="backup-table__cell backup-table__size">
            {{ formatSize(file.sizeBytes) }}
          </YTableTd>
          <YTableTd class="backup-table__cell backup-table__actions">
            <div class="backup-table__action-list">
              <YTooltip
                hint="Восстановить систему из этой копии"
                position="top-center"
              >
                <YButton
                  aria-label="Восстановить из резервной копии"
                  class="backup-table__action"
                  :disabled="busy || disabled"
                  :size="SizesEnum.small"
                  :type="ButtonTypeEnum.outline"
                  @click="$emit('restore', file)"
                >
                  <YIcon :height="22" :name="IconNameEnum.reset" :width="22" />
                </YButton>
              </YTooltip>
              <YTooltip hint="Удалить резервную копию" position="top-center">
                <YButton
                  aria-label="Удалить резервную копию"
                  class="backup-table__action backup-table__action_danger"
                  :disabled="busy || disabled"
                  :size="SizesEnum.small"
                  :type="ButtonTypeEnum.outline"
                  @click="$emit('delete', file)"
                >
                  <YIcon :height="22" :name="IconNameEnum.trash" :width="22" />
                </YButton>
              </YTooltip>
            </div>
          </YTableTd>
        </YTableRowNew>
      </template>
    </YTableNew>

    <div v-if="!attrs.length" class="backup-table__empty">
      <YIcon :height="26" :name="IconNameEnum.archive" :width="26" />
      <strong>Резервных копий пока нет</strong>
      <span>Создайте первую копию кнопкой выше.</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ButtonTypeEnum,
  Button as YButton,
  HeadTableRowNew as YHeadTableRowNew,
  Icon as YIcon,
  IconNameEnum,
  SizesEnum,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  Tooltip as YTooltip
} from '@pksep/yui';
import type {
  IBaseTableEmit,
  IBaseTableProps
} from '@/components/SaveBaseData/interface';

defineOptions({ name: 'BackupTable' });
withDefaults(defineProps<IBaseTableProps>(), {
  busy: false,
  disabled: false,
  startIndex: 0
});
defineEmits<IBaseTableEmit>();

const formatDate = (value: string): string =>
  new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'short',
    timeStyle: 'medium'
  }).format(new Date(value));

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / 1024 / 1024).toFixed(2)} МБ`;
};
</script>

<style scoped>
.backup-table-wrap {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
  border: 1px solid #cdd3dc;
  border-radius: 5px;
}

.backup-table {
  width: 100%;
  min-width: 900px;
  color: #1d2433;
}

.backup-table :deep(.table__body) {
  max-height: 48vh;
}

.backup-table__head-row {
  background: #eef1f5;
}

.backup-table__row {
  --td-vertical-padding: 10px;
  min-height: 58px;
  background: #fff;
}

.backup-table__row + .backup-table__row {
  border-top: 1px solid #e2e6ec;
}

.backup-table__cell {
  padding-right: 12px;
  overflow-wrap: anywhere;
}

.backup-table__index {
  width: 54px;
  text-align: center;
}

.backup-table__date {
  width: 170px;
  white-space: nowrap;
}

.backup-table__name {
  width: 31%;
}

.backup-table__file-name,
.backup-table__source {
  display: block;
}

.backup-table__file-name {
  font-weight: 600;
}

.backup-table__source {
  margin-top: 3px;
  color: #687386;
  font-size: 12px;
}

.backup-table__location {
  width: 24%;
}

.backup-table__size {
  width: 100px;
  white-space: nowrap;
}

.backup-table__actions {
  width: 132px;
  text-align: center;
}

.backup-table__action-list {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.backup-table__action {
  display: flex;
  width: 40px;
  min-width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  gap: 0;
  padding: 0 !important;
}

.backup-table__action :deep(svg) {
  flex: 0 0 22px;
}

.backup-table__action_danger {
  color: #a92f2f;
}

.backup-table__empty {
  display: flex;
  min-height: 150px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 7px;
  color: #687386;
  background: #fff;
  text-align: center;
}

.backup-table__empty strong {
  color: #313844;
  font-size: 15px;
}
</style>
