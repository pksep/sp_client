<template>
  <YTable ref="table" class="table-production-result-work" :data-testid>
    <template #colspan>
      <col style="width: 70px" />
      <col style="width: 80px" />
      <col style="width: 170px" />
      <col style="width: 90px" />
      <col style="width: 90px" />
      <col style="width: 110px" />
    </template>
    <template #head>
      <YHeadTableRow
        class="table-production-result-work__head-row"
        :data-testid="`${dataTestid}-HeadRow}`"
      >
        <YTableTh
          class="table-production-result-work__th"
          :data-testid="`${dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th"
          :data-testid="`${dataTestid}-HeadRow-Tabel`"
        >
          Табель
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th"
          :data-testid="`${dataTestid}-HeadRow-Name`"
        >
          ФИО
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th"
          :data-testid="`${dataTestid}-HeadRow-CountPosition`"
        >
          Кол-во позиций
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th"
          :data-testid="`${dataTestid}-HeadRow-CountEntity`"
        >
          Кол-во сущностей
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th"
          :data-testid="`${dataTestid}-HeadRow-ExecutionTime`"
        >
          Затраченное время ч/мин
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in props.items"
        :key="item.id"
        class="table-production-result-work__row"
        :data-testid="`${dataTestid}-Row${item.id}`"
        @dblclick="handleDoubleClickRow(item.id)"
      >
        <!-- № -->
        <YTableTd
          class="center"
          :data-testid="`${dataTestid}-Row${item.id}-Number`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- Табель -->
        <YTableTd
          class="center"
          :data-testid="`${dataTestid}-Row${item.id}-Tabel`"
        >
          {{ item.tabel }}
        </YTableTd>

        <!-- ФИО -->
        <YTableTd
          class="center"
          :data-testid="`${dataTestid}-Row${item.id}-Name`"
        >
          {{ item.name }}
        </YTableTd>

        <!-- Кол-во позиций -->
        <YTableTd
          class="center"
          :data-testid="`${dataTestid}-Row${item.id}-CountPosition`"
        >
          {{ item.countPosition }}
        </YTableTd>

        <!-- Кол-во сущностей -->
        <YTableTd
          class="center"
          :data-testid="`${dataTestid}-Row${item.id}-CountEntity`"
        >
          {{ item.countEntity }}
        </YTableTd>

        <!-- Затраченное время -->

        <YTableTd
          class="center"
          :data-testid="`${dataTestid}-Row${item.id}-ExecutionTime`"
        >
          {{ getTimeFromMinute(item.executionTime) }}
        </YTableTd>
      </YTableRow>
      <YTableRow class="result-row" :data-testid="`${dataTestid}-Row-Result`">
        <YTableTd
          class="result-row-title"
          colspan="5"
          :data-testid="`${dataTestid}-Row-Result`"
          >Итого:</YTableTd
        >

        <YTableTd
          class="result-work__td result-work__td_all-time center"
          data-testid="ResultWork-TbodyRowTotal-AllTime"
        >
          {{ getTimeFromMinute(totalTimeMinutes) }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITableProductionResultWorkProps } from '@/components/Production/interface';
import { openInNewTab } from '@pksep/zod-shared';
import { Table } from '@pksep/yui';
import { computed, useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import { getTimeFromMinute } from '@/utils/time';

defineOptions({
  name: 'TableProductionResultWork'
});

const router = useRouter();

const props = withDefaults(defineProps<ITableProductionResultWorkProps>(), {
  dataTestid: 'TableProductionResultWork'
});

const totalTimeMinutes = computed(() =>
  props.items.reduce((acc, item) => {
    return acc + item.executionTime;
  }, 0)
);

const table = useTemplateRef<InstanceType<typeof Table>>('table');

watch(
  () => props.items,
  () => {
    if (table.value) {
      table.value.scrollToTop();
    }
  },
  {
    deep: true
  }
);

const handleDoubleClickRow = (userId: number): void => {
  const startDate =
    props?.range?.start === null ? null : props?.range?.start?.toString();
  const endDate =
    props?.range?.end === null ? null : props?.range?.end?.toString();

  const route = router.resolve({
    name: 'resultwork',
    query: {
      responsibleUserIds: [userId],
      startDate,
      endDate
    }
  });

  openInNewTab(route.href);
};
</script>

<style scoped>
th.table-production-result-work__th {
  --th-horizontal-padding: 4px;
  height: 66px;
  line-height: 100%;
  hyphens: auto;
  overflow-wrap: anywhere;
}
.result-row {
  position: sticky;
  bottom: 0;
  background-color: var(--white);

  & .result-row-title {
    color: var(--text-color);
    font-weight: 700;
  }
}
</style>
