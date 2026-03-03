<template>
  <YTable class="users-work-table" @unmount-scroll="handleScroll">
    <template #colspan>
      <col class="users-work-table__col" />

      <col class="users-work-table__col" />

      <col class="users-work-table__col" />

      <col class="users-work-table__col" />

      <col class="users-work-table__col" />

      <col class="users-work-table__col" />

      <col class="users-work-table__col" />
    </template>

    <template #head>
      <YHeadTableRow class="users-work-table__head-row">
        <YTableTh class="users-work-table__th">Дата</YTableTh>

        <YTableTh class="users-work-table__th">№ заказа</YTableTh>

        <YTableTh class="users-work-table__th">Изделие</YTableTh>

        <YTableTh class="users-work-table__th">Операция</YTableTh>

        <YTableTh class="users-work-table__th">Норма ч.</YTableTh>

        <YTableTh class="users-work-table__th">Кол-во, ч.</YTableTh>

        <YTableTh class="users-work-table__th">Итого, ч.</YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="result in results"
        :key="result.id"
        class="users-work-table__row"
      >
        <YTableTd class="users-work-table__td">
          {{ getLocalDate(result.date_build, '-') }}
        </YTableTd>

        <YTableTd class="users-work-table__td">
          {{ result.metalloworking?.number_order }}
        </YTableTd>

        <YTableTd class="users-work-table__td">
          {{ result.entity?.name }}
        </YTableTd>

        <YTableTd class="users-work-table__td">
          {{ result.operation?.full_name }}
        </YTableTd>

        <YTableTd class="users-work-table__td">{{
          getNormalHourse(result)
        }}</YTableTd>

        <YTableTd class="users-work-table__td">
          {{ result.quantity_shipped }}
        </YTableTd>

        <YTableTd class="users-work-table__td">
          {{ getNormalHourse(result) + result.quantity_shipped }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IUsersWorkTableEmit,
  IUsersWorkTableProps
} from '@/components/Users/interfaces/interfaces';
import { IMarkResult } from '@/stores/interfaces/mark/interfaces';
import { getLocalDate } from '@/utils/date/date-to-locale';

defineOptions({
  name: 'UsersWorkTable'
});
defineProps<IUsersWorkTableProps>();
const emit = defineEmits<IUsersWorkTableEmit>();

const getNormalHourse = (result: IMarkResult): number => {
  if (result.operation_execution_time) {
    const { mainTime, helperTime, preTime } = result.operation_execution_time;
    return preTime + (mainTime + helperTime);
  }
  return 0;
};

const handleScroll = (e: Event): void => {
  emit('unmount-scroll', e);
};
</script>

<style scoped>
.users-work-table {
  height: 426px;
  color: #181818;
}

.users-work-table__col:first-child,
.users-work-table__col:nth-child(2) {
  width: 120px;
}

.users-work-table__col:nth-child(3) {
  width: 285px;
}

.users-work-table__col:nth-child(4) {
  width: 190px;
}

.users-work-table__col:nth-child(5),
.users-work-table__col:nth-child(6),
.users-work-table__col:nth-child(7) {
  width: 90px;
}

.users-work-table__th {
  --th-horizontal-padding: 2px;
  --th-vertical-padding: 26px;
}

:deep(.users-work-table__th.table-th) {
  line-height: 14px;
}

.users-work-table__row:nth-child(2n) {
  background-color: var(--background-light-color);
}

.users-work-table__row:hover {
  background-color: var(--primary-hover-light-color);
}

.users-work-table__th,
.users-work-table__td {
  word-break: break-all;
}
</style>
