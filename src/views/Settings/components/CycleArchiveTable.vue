<template>
  <div
    class="cycle-archive-table"
    :data-testid="`CyclesPage-${tableKey}Table`"
    @dragover.capture="onDragOver"
    @drop.capture="onDrop"
  >
    <YTableNew
      class="cycle-archive-table__table"
      is-show-vertical-scroll
      @unmount-scroll="() => {}"
    >
      <template #head>
        <YHeadTableRowNew>
          <YTableTh class="cycle-archive-table__cell cycle-archive-table__th">
            <span class="cycle-archive-table__sr-only">Перемещение</span>
          </YTableTh>
          <YTableTh class="cycle-archive-table__cell cycle-archive-table__th">
            №
          </YTableTh>
          <YTableTh class="cycle-archive-table__cell cycle-archive-table__th">
            Название
          </YTableTh>
          <YTableTh class="cycle-archive-table__cell cycle-archive-table__th">
            Описание
          </YTableTh>
        </YHeadTableRowNew>
      </template>

      <template #search>
        <YSearch
          v-model="searchQuery"
          class="cycle-archive-table__search"
          placeholder="Поиск по названию"
          show-history
          @enter="emit('search', $event)"
        />
      </template>

      <template #body-group>
        <Draggable
          class="table__body"
          group="cycles-archive"
          handle=".drag-handle_active"
          item-key="id"
          tag="tbody"
          :disabled="isSaving"
          :list="cycles"
          @add="onAdd"
          @end="emit('dragEnd')"
          @start="onDragStart"
        >
          <template #item="{ element: cycle }">
            <YTableRowNew
              class="cycle-archive-table__row"
              :class="{
                'cycle-archive-table__row_selected':
                  selectedCycleId === cycle.id
              }"
              :data-testid="`CyclesPage-Row-${cycle.id}`"
              @click="emit('select', cycle.id)"
            >
              <YTableTd
                class="cycle-archive-table__cell drag-handle"
                :aria-label="`Перетащить цикл «${cycle.name}»`"
                :class="{ 'drag-handle_active': !isSaving }"
                :data-testid="`CyclesPage-DragHandle-${cycle.id}`"
              >
                <div class="drag-handle__content">
                  <YIcon color="var(--text-disabled)" name="move" />
                </div>
              </YTableTd>
              <YTableTd class="cycle-archive-table__cell">
                {{ cycle.id }}
              </YTableTd>
              <YTableTd class="cycle-archive-table__cell">
                {{ cycle.name }}
              </YTableTd>
              <YTableTd class="cycle-archive-table__cell">
                {{ cycle.description }}
              </YTableTd>
            </YTableRowNew>
          </template>
          <template #footer>
            <YTableRowNew
              v-if="!cycles.length && !draggedCycle"
              class="cycle-archive-table__empty-row"
            >
              <YTableTd class="cycle-archive-table__empty" colspan="4">
                {{ emptyText }}
              </YTableTd>
            </YTableRowNew>
          </template>
        </Draggable>
      </template>
    </YTableNew>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import Draggable from 'vuedraggable';
import type { ICycle } from '@/stores/interfaces/cycle';

const props = defineProps<{
  cycles: ICycle[];
  draggedCycle: ICycle | null;
  tableKey: string;
  emptyText: string;
  isSaving: boolean;
  selectedCycleId: number | null;
}>();

const emit = defineEmits<{
  search: [value: string];
  select: [id: number];
  dragStart: [cycle: ICycle];
  dragEnd: [];
  dropCycle: [];
}>();

const searchQuery = ref('');

const onDragStart = (event: { oldDraggableIndex: number }): void => {
  const cycle = props.cycles[event.oldDraggableIndex];

  if (cycle) {
    emit('dragStart', cycle);
  }
};

const onDragOver = (event: DragEvent): void => {
  if (!props.draggedCycle || props.isSaving) return;

  event.preventDefault();

  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move';
  }
};

const onDrop = (event: DragEvent): void => {
  if (!props.draggedCycle || props.isSaving) return;

  event.preventDefault();
  emit('dropCycle');
};

const onAdd = (event: { originalEvent?: Event }): void => {
  if (event.originalEvent && event.originalEvent.type !== 'dragend') {
    emit('dropCycle');
  }
};
</script>

<style scoped>
.cycle-archive-table {
  padding: 12px;
  border-radius: 5px;
  background-color: var(--white);
}

.cycle-archive-table__table {
  height: calc(100vh - 300px);
  min-height: 220px;
}

:deep(.table__table) {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

:deep(.table__head) {
  display: table;
  flex-shrink: 0;
  width: 100%;
  table-layout: fixed;
}

:deep(.table__body) {
  display: block;
  position: relative;
  flex: 1 0 auto;
  min-height: 160px;
}

.cycle-archive-table__row,
.cycle-archive-table__empty-row {
  display: table;
  width: 100%;
  table-layout: fixed;
}

.cycle-archive-table__th {
  --th-vertical-padding: 20px;
  --th-horizontal-padding: 4px;
}

.cycle-archive-table__cell:first-child {
  width: 36px;
  text-align: center;
}

.cycle-archive-table__cell:nth-child(2) {
  width: 44px;
  text-align: center;
}

.cycle-archive-table__cell:nth-child(3) {
  width: 40%;
}

.cycle-archive-table__cell {
  hyphens: auto;
}

.cycle-archive-table__search {
  max-height: 40px;
}

:deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.cycle-archive-table__row {
  cursor: pointer;
}

.cycle-archive-table__row_selected {
  background-color: var(--primary-hover-light-color);
}

.drag-handle {
  color: var(--border-table);
  cursor: default;
  padding: 0 !important;
  position: relative;
  vertical-align: middle;
}

.drag-handle__content {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.drag-handle__content :deep(svg) {
  flex-shrink: 0;
}

.drag-handle_active {
  cursor: move;
  color: var(--text-light-color);
}

.cycle-archive-table__empty-row {
  position: absolute;
  inset: 0;
  height: 100%;
  pointer-events: none;
}

.cycle-archive-table__empty {
  height: 100%;
  text-align: center;
  white-space: normal;
  color: var(--text-disabled);
}

.cycle-archive-table__empty-row:last-child :deep(.table-td) {
  border-bottom: 0;
}

.cycle-archive-table__sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}
</style>
