<template>
  <YTableNew
    class="backup-table"
    data-testid="BackupTable"
    is-show-horizontal-scroll
    is-show-vertical-scroll
    :aria-busy="loading"
    @unmount-scroll="$emit('scroll', $event)"
  >
    <template #head>
      <YHeadTableRowNew>
        <YTableTh class="backup-table__index">№</YTableTh>
        <YTableTh class="backup-table__date">Дата создания</YTableTh>
        <YTableTh class="backup-table__name">Файл резервной копии</YTableTh>
        <YTableTh class="backup-table__size">Размер</YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #body>
      <YTableRowNew
        v-for="(file, index) in attrs"
        :key="`${file.destinationKey}:${file.fileName}`"
        class="backup-table__row"
        data-testid="BackupTable-Row"
        tabindex="0"
        :aria-selected="isSelected(file)"
        :type="isSelected(file) ? 'selected' : 'default'"
        @click="choose(file)"
        @keydown.enter.prevent="choose(file)"
        @keydown.space.prevent="choose(file)"
      >
        <YTableTd class="backup-table__index">{{ index + 1 }}</YTableTd>
        <YTableTd class="backup-table__date">
          {{ formatDate(file.createdAt) }}
        </YTableTd>
        <YTableTd class="backup-table__name">
          <span class="backup-table__file-name">{{ file.fileName }}</span>
          <span class="backup-table__location" :title="file.destinationLabel">
            {{ file.destinationLabel }}
          </span>
        </YTableTd>
        <YTableTd class="backup-table__size">
          {{ formatSize(file.sizeBytes) }}
        </YTableTd>
      </YTableRowNew>
      <YTableRowNew v-if="!attrs.length">
        <YTableTd class="backup-table__empty" :colspan="4">
          {{ loading ? 'Загрузка...' : 'Резервных копий пока нет' }}
        </YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import {
  HeadTableRowNew as YHeadTableRowNew,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh
} from '@pksep/yui';
import type { BackupFile } from '@/api/backups';
import type {
  IBaseTableEmit,
  IBaseTableProps
} from '@/components/SaveBaseData/interface';

defineOptions({ name: 'BackupTable' });
const props = withDefaults(defineProps<IBaseTableProps>(), {
  busy: false,
  loading: false,
  selectedFile: null
});
const emit = defineEmits<IBaseTableEmit>();

const isSelected = (file: BackupFile): boolean =>
  props.selectedFile?.destinationKey === file.destinationKey &&
  props.selectedFile?.fileName === file.fileName;

const choose = (file: BackupFile): void => {
  if (!props.busy) emit('choose', isSelected(file) ? null : file);
};

const formatDate = (value: string): string =>
  new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(new Date(value));

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / 1024 / 1024).toFixed(2)} МБ`;
};
</script>

<style scoped>
.backup-table {
  --scroll-wrapper-height: 480px;
  --scroll-wrapper-max-height: 60dvh;
  --th-vertical-padding: 15px;
  --th-horizontal-padding: 12px;
  --td-vertical-padding: 14px;
  --td-horizontal-padding: 12px;
  width: 100%;
  min-width: 0;
  color: var(--text-primary);
}

.backup-table :deep(.table__table) {
  min-width: 590px;
}

.backup-table__row {
  cursor: pointer;
}

.backup-table__row:focus-visible {
  outline: 2px solid var(--primary-color);
  outline-offset: -2px;
}

.backup-table__index {
  width: 44px;
  text-align: center;
}

.backup-table__date {
  width: 150px;
  white-space: nowrap;
}

.backup-table__file-name,
.backup-table__location {
  display: block;
  overflow-wrap: anywhere;
  line-height: 1.5;
}

.backup-table__location {
  margin-top: 3px;
  color: var(--text-secondary);
  font-size: 12px;
}

.backup-table__size {
  width: 90px;
  white-space: nowrap;
}

.backup-table__empty {
  height: 160px;
  color: var(--text-secondary);
  text-align: center;
}

@media (max-width: 600px) {
  .backup-table {
    --scroll-wrapper-height: 340px;
  }
}
</style>
