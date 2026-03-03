<template>
  <YTable class="table-pt-by-entity" :data-testid>
    <template #head>
      <YHeadTableRow
        class="table-pt-by-entity__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_pt-number"
          :data-testid="`${dataTestid}-HeadRow-ThPTNumber`"
        >
          Номер ПЗ
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_start-time"
          :data-testid="`${dataTestid}-HeadRow-ThStartTime`"
        >
          Начало работ
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_execution-date"
          :data-testid="`${dataTestid}-HeadRow-ThExecutionDate`"
        >
          Дата выполнения
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_type"
          :data-testid="`${dataTestid}-HeadRow-ThType`"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_designation"
          :data-testid="`${dataTestid}-HeadRow-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_demand"
          :data-testid="`${dataTestid}-HeadRow-ThDemand`"
        >
          Потребность по ПЗ
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_deficit"
          :data-testid="`${dataTestid}-HeadRow-ThDeficit`"
        >
          Дефицит по ПЗ
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="(task, idx) of tasks" :key="task.id">
        <YTableRow
          class="table-pt-by-entity__row table-pt-by-entity__row_pt"
          :data-testid="`${dataTestid}-Row${task.id}`"
        >
          <!-- № -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :data-testid="`${dataTestid}-Row${task.id}-Number`"
            :rowspan="task.items.length + 1 || 2"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Номер ПЗ -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :data-testid="`${dataTestid}-Row${task.id}-PTNumber`"
            :rowspan="task.items.length + 1 || 2"
          >
            {{ task.id }}
          </YTableTd>

          <!-- Начало работ -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :data-testid="`${dataTestid}-Row${task.id}-StartTime`"
            :rowspan="task.items.length + 1 || 2"
          >
            {{ getLocalDateAndTime(task.startTime, true) }}
          </YTableTd>

          <!-- Дата выполнения -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :data-testid="`${dataTestid}-Row${task.id}-ExecutionDate`"
            :rowspan="task.items.length + 1 || 2"
          >
            {{ getLocalDate(task.dateExecution, '-') }}
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-for="item in task.items"
          :key="`${task.id}-${item.id}`"
          class="table-pt-by-entity__row table-pt-by-entity__row_entity"
          :data-testid="`${dataTestid}-Row${task.id}+${item.id}`"
        >
          <!-- Тип -->
          <YTableTd
            class="table-pt-by-entity__td"
            :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Type`"
          >
            <div
              class="table-pt-by-entity__wrapper"
              :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Type-Wrapper`"
            >
              <YBadges
                class="table-pt-by-entity__badges"
                type="contrast-blue"
                disabled
                :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Type-Wrapper-Badges`"
                :text="item.typeLabel"
              />
            </div>
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            class="table-pt-by-entity__td"
            :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Name`"
            @click="handleClickOnName(item)"
          >
            <TableNameCell
              class="table-pt-by-entity__name-cell"
              :attention="item.attention"
              :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Name-Cell`"
              :description="item.description"
              :discontinued="item.discontinued"
            >
              {{ item.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="table-pt-by-entity__td"
            :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Designation`"
          >
            {{ item.designation }}
          </YTableTd>

          <!-- Потребность по ПЗ -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Demand`"
          >
            {{ item.demand }}
          </YTableTd>

          <!-- Дефицит по ПЗ -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :class="{
              'table-pt-by-entity__td_deficit': item.deficit < 0
            }"
            :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Deficit`"
          >
            {{ item.deficit }}
          </YTableTd>
        </YTableRow>
      </template>

      <Teleport to="body">
        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProductModal"
          @unmount="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import {
  ITablePTByEntityItem,
  ITablePTByEntityProps
} from '@/components/ProductionTask/interface';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { IzdType } from '@pksep/zod-shared';
import { reactive } from 'vue';

defineOptions({
  name: 'TablePTByEntity'
});

withDefaults(defineProps<ITablePTByEntityProps>(), {
  dataTestid: 'TablePTByEntity'
});

const state = reactive<{
  selectedId: number | null;
  isShowCbedModal: boolean;
  isShowProductModal: boolean;
}>({
  selectedId: null,
  isShowCbedModal: false,
  isShowProductModal: false
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.selectedId = null;
};

const handleClickOnName = (item: ITablePTByEntityItem): void => {
  state.selectedId = item.id;

  switch (item.type) {
    case IzdType.product:
      state.isShowProductModal = true;
      break;

    case IzdType.cbed:
      state.isShowCbedModal = true;
      break;
  }
};
</script>

<style scoped>
.table-pt-by-entity {
}
.table-pt-by-entity__head-row {
}

th.table-pt-by-entity__th {
  --th-horizontal-padding: 5px;
  line-height: 100%;
  hyphens: auto;
  height: 66px;
}
.table-pt-by-entity__th_number,
.table-pt-by-entity__th_type {
  width: 60px;
}

.table-pt-by-entity__th_pt-number,
.table-pt-by-entity__th_start-time,
.table-pt-by-entity__th_demand {
  width: 100px;
}

.table-pt-by-entity__th_execution-date {
  width: 110px;
}

.table-pt-by-entity__th_name {
  width: 160px;
}

.table-pt-by-entity__th_designation {
  width: 120px;
}

.table-pt-by-entity__th_deficit {
  width: 80px;
}

.table-pt-by-entity__row_pt:first-child:has(+ .table-pt-by-entity__row_entity)
  + .table-pt-by-entity__row_entity
  .table-pt-by-entity__td {
  border-top: 0.5px transparent solid;
}

.table-pt-by-entity__row_entity .table-pt-by-entity__td:first-child {
  border-left: 0.5px var(--border-color) solid;
}

.table-pt-by-entity__row_entity:last-child .table-pt-by-entity__td {
  border-bottom: 0.5px transparent solid;
}

.table-pt-by-entity__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.table-pt-by-entity__td_deficit {
  color: var(--error-dark-color);
}

.table-pt-by-entity__wrapper {
  display: flex;
  justify-content: center;
}
</style>
