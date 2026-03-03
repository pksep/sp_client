<template>
  <YTable ref="table" class="table-user-by-production-task" :data-testid>
    <template #colspan>
      <col width="28px" />
      <col width="90px" />
      <col width="150px" />
      <col width="90px" />
      <col width="90px" />
      <col width="90px" />
      <col width="90px" />
      <col width="90px" />
      <col width="90px" />
      <col width="90px" />
      <col width="90px" />
      <col width="220px" />
    </template>

    <template #head>
      <YHeadTableRow
        class="table-user-by-production-task__head-row"
        :data-testid="`${dataTestid}-HeadRow}`"
      >
        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_popover"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Popover`"
        />

        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_tabel-number"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-TabelNumber`"
        >
          Табельный номер
        </YTableTh>

        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_name"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Name`"
        >
          ФИО
        </YTableTh>

        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_employee"
          colspan="4"
          :data-testid="`${dataTestid}-HeadRow-Employee`"
        >
          Занятость сотрудника
        </YTableTh>

        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_employee-current"
          colspan="4"
          :data-testid="`${dataTestid}-HeadRow-EmployeeCurrent`"
        >
          Занятость на данный момент
        </YTableTh>

        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_operations"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Operations`"
        >
          Операции
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="table-user-by-production-task__head-row table-user-by-production-task__head-row_sub"
        :data-testid="`${dataTestid}-HeadRow-Sub`"
      >
        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_count-position"
          :data-testid="`${dataTestid}-HeadRow-Sub-CountPosition`"
        >
          <YTooltip
            class="table-user-by-production-task__tooltip"
            hint="Кол-во позиций по заказам склада и производственным заданиям"
            hint-class="table-user-by-production-task__hint"
            position="top-left"
          >
            Кол-во позиций <br />
            ЗС/ПЗ
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_count-entity"
          :data-testid="`${dataTestid}-HeadRow-Sub-CountEntity`"
        >
          <YTooltip
            class="table-user-by-production-task__tooltip"
            hint="Кол-во сущностей  по заказам склада и производственным заданиям"
            hint-class="table-user-by-production-task__hint table-user-by-production-task__hint_entity"
            position="top-left"
          >
            Кол-во сущностей <br />
            ЗС/ПЗ
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_time"
          :data-testid="`${dataTestid}-HeadRow-Sub-StorageTime`"
        >
          Время, ч/мин ЗС
        </YTableTh>

        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_time"
          :data-testid="`${dataTestid}-HeadRow-Sub-Time`"
        >
          Время, ч/мин ПЗ
        </YTableTh>

        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_count-position"
          :data-testid="`${dataTestid}-HeadRow-Sub-CountPosition`"
        >
          <YTooltip
            class="table-user-by-production-task__tooltip"
            hint="Кол-во позиций по заказам склада и производственным заданиям"
            hint-class="table-user-by-production-task__hint"
            position="top-left"
          >
            Кол-во позиций <br />
            ЗС/ПЗ
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_count-entity"
          :data-testid="`${dataTestid}-HeadRow-Sub-CountEntity`"
        >
          <YTooltip
            class="table-user-by-production-task__tooltip"
            hint="Кол-во сущностей  по заказам склада и производственным заданиям"
            hint-class="table-user-by-production-task__hint table-user-by-production-task__hint_entity"
            position="top-left"
          >
            Кол-во сущностей <br />
            ЗС/ПЗ
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_time"
          :data-testid="`${dataTestid}-HeadRow-Sub-StorageTime`"
        >
          Время, ч/мин ЗС
        </YTableTh>

        <YTableTh
          class="table-user-by-production-task__th table-user-by-production-task__th_time"
          :data-testid="`${dataTestid}-HeadRow-Sub-Time`"
        >
          Время, ч/мин ПЗ
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="item in state.items" :key="item.id">
        <YTableRow
          class="table-user-by-production-task__row"
          :data-testid="`${dataTestid}-Row${item.id}`"
          @click="unmountSelectUser(item.id)"
        >
          <!-- Онлайн табло по пользователю и др. -->
          <YTableTd
            class="table-user-by-production-task__td table-user-by-production-task__td_popover"
            :data-testid="`${dataTestid}-Row${item.id}-Popover`"
            :rowspan="
              item.currentEmployee.length ? item.currentEmployee.length + 1 : 2
            "
            @click.stop="togglePopover(item.id, $event)"
          >
            <div
              class="table-user-by-production-task__wrapper"
              :data-testid="`${dataTestid}-Row${item.id}-Popover-Wrapper`"
            >
              <YPopover
                class="table-user-by-production-task__popover"
                tooltip="Онлайн табло по ПЗ и др."
                :data-testid="`${dataTestid}-Row${item.id}-Popover-Popover`"
                :is-show="statePopover.popoverOpen[item.id]"
                :options="item.popover"
                @click.stop="togglePopover(item.id, $event)"
                @close="closePopover(item.id)"
              />
            </div>
          </YTableTd>

          <!-- Табельный номер -->
          <YTableTd
            class="table-user-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-TabelNumber`"
            :rowspan="
              item.currentEmployee.length ? item.currentEmployee.length + 1 : 2
            "
          >
            {{ item.tabelNumber }}
          </YTableTd>

          <!-- ФИО -->
          <YTableTd
            class="table-user-by-production-task__td center"
            :data-testid="`${dataTestid}-Row${item.id}-Name`"
            :rowspan="
              item.currentEmployee.length ? item.currentEmployee.length + 1 : 2
            "
          >
            {{ item.name }}
          </YTableTd>

          <!-- Кол-во позиций ЗС/ПЗ -->
          <YTableTd
            class="table-user-by-production-task__td center"
            :data-testid="`${dataTestid}-Row${item.id}-CountPosition`"
            :rowspan="
              item.currentEmployee.length ? item.currentEmployee.length + 1 : 2
            "
          >
            {{ item.employee.countStoragePosition }} /
            {{ item.employee.countPostion }}
          </YTableTd>

          <!-- Кол-во сущностей ЗС/ПЗ -->
          <YTableTd
            class="table-user-by-production-task__td center"
            :data-testid="`${dataTestid}-Row${item.id}-CountEntity`"
            :rowspan="
              item.currentEmployee.length ? item.currentEmployee.length + 1 : 2
            "
          >
            {{ item.employee.countStorageEntity }} /
            {{ item.employee.countEntity }}
          </YTableTd>

          <!-- Время ч/мин ЗС -->
          <YTableTd
            class="table-user-by-production-task__td center"
            :data-testid="`${dataTestid}-Row${item.id}-StorageTime`"
            :rowspan="
              item.currentEmployee.length ? item.currentEmployee.length + 1 : 2
            "
          >
            {{ item.employee.storageTime }}
          </YTableTd>

          <!-- Время ч/мин ПЗ -->
          <YTableTd
            class="table-user-by-production-task__td center"
            :data-testid="`${dataTestid}-Row${item.id}-Time`"
            :rowspan="
              item.currentEmployee.length ? item.currentEmployee.length + 1 : 2
            "
          >
            {{ item.employee.time }}
          </YTableTd>
        </YTableRow>

        <template v-if="item.currentEmployee.length !== 0">
          <YTableRow
            v-for="(operation, idx) in item.currentEmployee"
            :key="idx"
            class="table-user-by-production-task__row table-user-by-production-task__row_operation"
            :data-testid="`${dataTestid}-Row${item.id}-Operation${idx}`"
            @click="unmountSelectUser(item.id)"
          >
            <!-- Кол-во позиций ЗС/ПЗ на данный момент -->
            <YTableTd
              class="table-user-by-production-task__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Operation${idx}-CountPosition`"
            >
              {{ operation.countStoragePosition }} /
              {{ operation.countPostion }}
            </YTableTd>

            <!-- Кол-во сущностей ЗС/ПЗ на данный момент -->
            <YTableTd
              class="table-user-by-production-task__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Operation${idx}-CountEntity`"
            >
              {{ operation.countStorageEntity }} / {{ operation.countEntity }}
            </YTableTd>

            <!-- Время ч/мин ЗС на данный момент -->
            <YTableTd
              class="table-user-by-production-task__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Operation${idx}-StorageTime`"
            >
              {{ operation.storageTime }}
            </YTableTd>

            <!-- Время ч/мин ПЗ на данный момент -->
            <YTableTd
              class="table-user-by-production-task__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Operation${idx}-Time`"
            >
              {{ operation.time }}
            </YTableTd>

            <!-- Операции -->
            <YTableTd
              class="table-user-by-production-task__td"
              :data-testid="`${dataTestid}-Row${item.id}-Operation${idx}-OperationName`"
            >
              {{ operation.operationName }}
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow
          v-else
          class="table-user-by-production-task__row table-user-by-production-task__row_operation"
          :data-testid="`${dataTestid}-Row${item.id}-NonOperation`"
        >
          <YTableTd
            class="table-user-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-NonOperation-CountPosition`"
          />

          <YTableTd
            class="table-user-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-NonOperation-CountEntity`"
          />

          <!-- Время ч/мин ЗС на данный момент -->
          <YTableTd
            class="table-user-by-production-task__td center"
            :data-testid="`${dataTestid}-Row${item.id}-NonOperation-StorageTime`"
          />

          <YTableTd
            class="table-user-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-NonOperation-Time`"
          />

          <YTableTd
            class="table-user-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-NonOperation-OperationName`"
          />
        </YTableRow>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  ITableUserByProductionTaskEmit,
  ITableUserByProductionTaskItemWithAction,
  ITableUserByProductionTaskProps
} from '@/components/Production/interface';
import usePopover from '@/extensions/popover/use-popover';
import { showMessage } from '@/utils';
import { Table } from '@pksep/yui';
import { onMounted, reactive, useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';

defineOptions({
  name: 'TableUserByProductionTask'
});

const { closePopover, togglePopover, state: statePopover } = usePopover();
const router = useRouter();

const props = withDefaults(defineProps<ITableUserByProductionTaskProps>(), {
  dataTestid: 'TableUserByProductionTask'
});
const emit = defineEmits<ITableUserByProductionTaskEmit>();

const state = reactive<{
  items: ITableUserByProductionTaskItemWithAction[];
}>({
  items: []
});
const table = useTemplateRef<InstanceType<typeof Table>>('table');

const unmountSelectUser = (id: number): void => emit('unmount-select-user', id);

watch(
  () => props.items,
  () => {
    init();
    if (table.value) {
      table.value.scrollToTop();
    }
  },
  {
    deep: true
  }
);

const init = (): void => {
  state.items = props.items.map(item => ({
    ...item,
    popover: [
      {
        value: 'Онлайн табло по ПЗ',
        function: () => {
          if (item.currentEmployee.length === 0) {
            showMessage(
              '',
              'У данного пользователя отсутствуют производственные задания',
              'e'
            );
            return;
          }
          const { href } = router.resolve({
            name: 'sclad-board-production',
            query: {
              userIdByProductionTask: item.id,
              orderType: props.orderType
            }
          });

          window.open(href, '_blank');
        }
      },

      {
        value: 'ПЗ по пользователю',
        function: () => {
          if (item.currentEmployee.length === 0) {
            showMessage(
              '',
              'У данного пользователя отсутствуют производственные задания',
              'e'
            );
            return;
          }
          const { href } = router.resolve({
            name: 'task-by-user',
            params: {
              taskId: 'null',
              userId: item.id
            }
          });
          window.open(href, '_blank');
        }
      }
    ]
  }));
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.table-user-by-production-task {
  color: var(--text-color);
}
.table-user-by-production-task__head-row {
}

.table-user-by-production-task__head-row .table-user-by-production-task__th {
  height: 30px;
}

.table-user-by-production-task__head-row_sub {
  color: var(--primary-color);
}

.table-user-by-production-task__head-row_sub
  .table-user-by-production-task__th {
  height: 50px;
}

.table-user-by-production-task__head-row_sub
  .table-user-by-production-task__th:first-child {
  border-left: 0.5px solid var(--border-color);
}

th.table-user-by-production-task__th {
  line-height: 120%;
}

th.table-user-by-production-task__th_popover,
th.table-user-by-production-task__th_tabel-number,
th.table-user-by-production-task__th_name,
th.table-user-by-production-task__th_operations {
  border-bottom: 0.5px solid var(--border-color);
}

.table-user-by-production-task__th_popover {
  /* width: 28px; */
}

.table-user-by-production-task__th_tabel-number {
  /* width: 90px; */
}

.table-user-by-production-task__th_name {
  /* width: 150px; */
}

.table-user-by-production-task__th_employee,
.table-user-by-production-task__th_employee-current {
  /* width: 220px; */
}

.table-user-by-production-task__th_operations {
  /* width: 220px; */
}

.table-user-by-production-task__th_count-position {
  /* width: 70px; */
}

.table-user-by-production-task__th_count-entity {
  /* width: 90px; */
}

.table-user-by-production-task__th_time {
  /* width: 60px; */
}

.table-user-by-production-task__row {
}

.table-user-by-production-task__row_operation
  .table-user-by-production-task__td:first-child {
  border-left: 0.5px solid var(--border-color);
}

.table-user-by-production-task__row_operation:nth-child(2)
  .table-user-by-production-task__td {
  border-top: 0.5px solid transparent;
}

.table-user-by-production-task__row_operation:last-child
  .table-user-by-production-task__td {
  border-bottom: 0.5px solid transparent;
}

.table-user-by-production-task__td {
  --td-vertical-padding: 10.5px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.table-user-by-production-task__wrapper {
  display: flex;
  justify-content: center;
}

.table-user-by-production-task__popover {
}

div.table-user-by-production-task__tooltip {
  width: 100%;
}

:global(div.table-user-by-production-task__hint.tooltip-yui-kit__hint) {
  --hint-width: 288px;
  text-align: center;
}

:global(div.table-user-by-production-task__hint_entity.tooltip-yui-kit__hint) {
  --hint-width: 299px;
}
</style>
