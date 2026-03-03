<template>
  <YTableNew class="uthet-work-time-table">
    <template #head>
      <YHeadTableRowNew class="uthet-work-time-table">
        <YTableTh class="uthet-work-time-table__th uthet-work-time-table__cell"
          >№</YTableTh
        >

        <YTableTh class="uthet-work-time-table__th uthet-work-time-table__cell">
          {{ $tt('uthetWorkTime.table.headers', 'mounth') }}
        </YTableTh>

        <YTableTh class="uthet-work-time-table__th uthet-work-time-table__cell">
          {{ $tt('uthetWorkTime.table.headers.countWorkDay') }}
        </YTableTh>

        <YTableTh class="uthet-work-time-table__th uthet-work-time-table__cell">
          {{ $tt('uthetWorkTime.table.headers.workHours') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #body>
      <YTableRowNew
        v-for="(month, idx) in state.months"
        :key="idx"
        class="uthet-work-time-table__row"
      >
        <YTableTd
          class="uthet-work-time-table__td uthet-work-time-table__cell uthet-work-time-table__td_center"
          >{{ idx + 1 }}</YTableTd
        >

        <YTableTd
          class="uthet-work-time-table__td uthet-work-time-table__cell"
          >{{ $tt('months', month) }}</YTableTd
        >

        <YTableTd
          class="uthet-work-time-table__td uthet-work-time-table__cell uthet-work-time-table__td_center"
        >
          21
        </YTableTd>

        <YTableTd class="uthet-work-time-table__td uthet-work-time-table__cell">
          {{ idx + 198 }}
        </YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import { MonthEnum } from '@/utils/enums';
import { reactive } from 'vue';

defineOptions({
  name: 'UthetWorkTimeTable'
});

const state = reactive<{
  months: MonthEnum[];
}>({
  months: Object.values(MonthEnum)
});
</script>

<style scoped>
.uthet-work-time-table {
  background-color: transparent;
  color: #181818;
}
.uthet-work-time-table__th {
  --th-vertical-padding: 5.5px;
}

.uthet-work-time-table__cell:first-child {
  width: 70px;
}

.uthet-work-time-table__cell:nth-child(2) {
  width: 298px;
}

.uthet-work-time-table__cell:nth-child(3),
.uthet-work-time-table__cell:nth-child(4) {
  width: 200px;
}

.uthet-work-time-table__row {
  background-color: var(--white);
}

.uthet-work-time-table__td_center {
  text-align: center;
}
</style>
