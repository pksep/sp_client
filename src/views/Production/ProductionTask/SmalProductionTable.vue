<template>
  <div data-testid="TaskTable-Container">
    <YTable data-testid="TaskTable-Table">
      <template #colspan>
        <col style="width: 90px" />
        <col style="width: 100px" />
        <col />
        <col style="width: 30px" />
      </template>
      <template #head>
        <YHeadTableRow data-testid="TaskTable-Tr">
          <YTableTh data-testid="TaskTable-Th-Number">Номер ПЗ</YTableTh>
          <YTableTh data-testid="TaskTable-Th-NumberPZ">Дата создания</YTableTh>
          <YTableTh data-testid="TaskTable-Th-NumberPZ">Описание</YTableTh>
          <YTableTh data-testid="TaskTable-Th-NumberPZ" />
        </YHeadTableRow>
      </template>
      <template #body>
        <YTableRow
          v-for="(item, inx) of props.items"
          :key="inx"
          data-testid="TaskTable-Tbody-Tr"
          :class="{
            'td-row': true,
            'td-row-all': item === state.selectItem,
            tooltip: true
          }"
          @click="click(item)"
          @dblclick="dbClick(item)"
        >
          <YTableTd data-testid="TaskTable-Td-Number">
            {{ item?.id }}
          </YTableTd>
          <YTableTd data-testid="TaskTable-Td-NumberPZ">
            {{ getLocalDate(item?.due_data, '-') }}
          </YTableTd>
          <YTableTd data-testid="TaskTable-Td-due_data">
            {{ item?.description }}
          </YTableTd>
          <YTableTd
            class="center"
            data-testid="TaskTable-Td-description"
            style="padding: 0"
          >
            <YButton
              class="delete-button"
              size="small"
              type="ghost"
              @click="emits('unmount-remove', item)"
            >
              <YIcon name="delete-small" :height="20" :width="20" />
            </YButton>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>
  </div>
</template>

<script setup lang="ts">
import { getLocalDate } from '@/utils/date/date-to-locale';
import { ModelProductionTask } from '@pksep/zod-shared';
import { reactive } from 'vue';

interface ISmallTaskTableProps {
  items: ModelProductionTask[];
}

const props = withDefaults(defineProps<ISmallTaskTableProps>(), {
  items: () => []
});

const state = reactive({
  selectItem: null,
  currentPage: 0
});

const emits = defineEmits([
  'unmount-click',
  'unmount-dbclick',
  'unmount-remove'
]);

const dbClick = (item: any): void => {
  state.selectItem = item;

  emits('unmount-dbclick', item);
};

const click = (item: any): void => {
  state.selectItem = item;

  emits('unmount-click', item);
};
</script>

<style scoped>
.delete-button {
  padding: 4px !important;
  min-height: 30px !important;
  background-color: transparent;

  & .icon-yui-kit {
    color: var(--error-dark-color);
  }
}

:deep(.table-th) {
  padding-inline: 0;
  --th-font-size: 12px;
}

.table-td {
  word-break: break-word !important;
}
</style>
