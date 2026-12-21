<template>
  <YModal
    open
    class="action-picker"
    :data-testid="`${testIdPrefix}-AddModal`"
    @close="emit('close')"
    @keydown.esc.stop.prevent="emit('close')"
  >
    <div class="action-picker__content">
      <h3 :data-testid="`${testIdPrefix}-AddModal-Title`">Добавить действие</h3>
      <YTableNew class="action-picker__table" is-show-vertical-scroll>
        <template #colspan>
          <col class="action-picker__number" />
          <col class="action-picker__name" />
          <col />
        </template>
        <template #head>
          <YHeadTableRowNew>
            <YTableTh>№</YTableTh>
            <YTableTh>Название</YTableTh>
            <YTableTh>Описание</YTableTh>
          </YHeadTableRowNew>
        </template>
        <template #search>
          <YSearch
            v-model="search"
            :data-testid="`${testIdPrefix}-AddSearch`"
            placeholder="Поиск по названию или описанию"
            show-history
          />
        </template>
        <template #body>
          <YTableRowNew
            v-for="(operation, index) in filtered"
            :key="operation.id"
            class="action-picker__row"
            :class="{
              'action-picker__row_selected': selectedId === operation.id
            }"
            :data-testid="`${testIdPrefix}-AddRow-${operation.id}`"
            @click="selectedId = operation.id"
          >
            <YTableTd>{{ index + 1 }}</YTableTd>
            <YTableTd>{{ operation.name }}</YTableTd>
            <YTableTd>{{ operation.description }}</YTableTd>
          </YTableRowNew>
        </template>
      </YTableNew>
      <div class="action-picker__buttons">
        <YButton
          :type="ButtonTypeEnum.outline"
          :data-testid="`${testIdPrefix}-AddCancel`"
          @click="emit('close')"
          >Отменить</YButton
        >
        <YButton
          :data-testid="`${testIdPrefix}-AddConfirm`"
          :disabled="!selectionVisible"
          @click="confirm"
          >Добавить</YButton
        >
      </div>
    </div>
  </YModal>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  Button as YButton,
  ButtonTypeEnum,
  HeadTableRowNew as YHeadTableRowNew,
  Modal as YModal,
  Search as YSearch,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh
} from '@pksep/yui';

const props = defineProps<{
  operations: { id: number; name: string; description?: string | null }[];
  initialId?: number | null;
  testIdPrefix: string;
}>();

const emit = defineEmits<{ close: []; select: [id: number] }>();
const search = ref('');
const selectedId = ref(props.initialId ?? null);
const filtered = computed(() => {
  const query = search.value.trim().toLocaleLowerCase();

  return props.operations.filter(operation =>
    [operation.name, operation.description].some(text =>
      text?.toLocaleLowerCase().includes(query)
    )
  );
});
const selectionVisible = computed(() =>
  filtered.value.some(option => option.id === selectedId.value)
);

function confirm(): void {
  if (selectionVisible.value && selectedId.value !== null)
    emit('select', selectedId.value);
}
</script>

<style scoped>
.action-picker {
  width: min(940px, 100vw);
  max-width: 100vw;
}

.action-picker__content {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 16px;
  padding: clamp(12px, 2vw, 28px);
  height: 100dvh;
  box-sizing: border-box;
}

.action-picker__content h3 {
  margin: 0;
  font-size: 20px;
}

.action-picker__table {
  min-width: 0;
  --th-vertical-padding: 12px;
  --th-horizontal-padding: clamp(6px, 1vw, 14px);
  --td-vertical-padding: 12px;
  --td-horizontal-padding: var(--th-horizontal-padding);
}

.action-picker__table :deep(table) {
  width: 100%;
  table-layout: fixed;
}

.action-picker__number {
  width: clamp(40px, 6vw, 64px);
}

.action-picker__name {
  width: 40%;
}

.action-picker__table :deep(thead tr:first-child th:first-child),
.action-picker__row :deep(td:first-child) {
  text-align: center;
}

.action-picker__row {
  cursor: pointer;
}

.action-picker__row :deep(td) {
  white-space: normal;
  overflow-wrap: anywhere;
  line-height: 1.4;
}

.action-picker__row:hover,
.action-picker__row_selected {
  background-color: var(--primary-hover-light-color, #e8eeff);
}

.action-picker__buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 12px;
  border-radius: 5px;
  box-shadow: 0 0 22px #00000012;
}
</style>
