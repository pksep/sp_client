<template>
  <YTable class="expenditures-complectation-table" :data-testid="dataTestid">
    <template #head>
      <YHeadTableRow
        class="expenditures-complectation-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="expenditures-complectation-table__th expenditures-complectation-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="expenditures-complectation-table__th expenditures-complectation-table__th_designation"
          :data-testid="`${dataTestid}-HeadRow-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="expenditures-complectation-table__th expenditures-complectation-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="expenditures-complectation-table__th expenditures-complectation-table__th_count"
          :data-testid="`${dataTestid}-HeadRow-ThCount`"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          class="expenditures-complectation-table__th expenditures-complectation-table__th_price"
          :data-testid="`${dataTestid}-HeadRow-ThPrice`"
        >
          Стоимость
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in items"
        :key="idx"
        class="expenditures-complectation-table__row"
        :data-testid="`${dataTestid}-Row${idx}`"
      >
        <YTableTd
          class="expenditures-complectation-table__td center"
          :data-testid="`${dataTestid}-Row${idx}-Number`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <YTableTd
          class="expenditures-complectation-table__td"
          :data-testid="`${dataTestid}-Row${idx}-Designation`"
        >
          {{ item.designation || '-' }}
        </YTableTd>

        <YTableTd
          class="expenditures-complectation-table__td"
          :data-testid="`${dataTestid}-Row${idx}-Name`"
        >
          <div
            class="expenditures-complectation-table__name-wrapper"
            :data-testid="`${dataTestid}-Row${idx}-Name-Wrapper`"
          >
            <div
              class="expenditures-complectation-table__name"
              :data-testid="`${dataTestid}-Row${idx}-Name-Wrapper-Name`"
            >
              {{ item.name }}
            </div>

            <div
              class="expenditures-complectation-table__icons"
              :data-testid="`${dataTestid}-Row${idx}-Name-Wrapper-Icons`"
            >
              <DiscontinuedIcon
                v-if="item.discontinued"
                :data-testid="`${dataTestid}-Row${idx}-Name-Wrapper-Icons-Discontinued`"
              />

              <AlertTriangle
                v-if="item?.attention"
                :data-testid="`${dataTestid}-Row${idx}-Name-Wrapper-Icons-Attention`"
                :text="item?.description"
              />
            </div>
          </div>
        </YTableTd>

        <YTableTd
          class="expenditures-complectation-table__td center"
          :data-testid="`${dataTestid}-Row${idx}-Count`"
        >
          {{ item.count }}
        </YTableTd>

        <YTableTd
          class="expenditures-complectation-table__td center"
          :data-testid="`${dataTestid}-Row${idx}-Price`"
        >
          {{ item.price }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { IExpendituresComplectationProps } from '@/components/Sclad/ConsumptionSclad/interfaces/interfaces';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

defineOptions({
  name: 'ExpendituresComplectationTable'
});

withDefaults(defineProps<IExpendituresComplectationProps>(), {
  dataTestid: 'ExpendituresComplectationTable'
});
</script>

<style scoped>
th.expenditures-complectation-table__th {
  line-height: 100%;
  height: 66px;
}
.expenditures-complectation-table__th_number {
  width: 50px;
}

.expenditures-complectation-table__th_designation {
  width: 130px;
}

.expenditures-complectation-table__th_name {
  width: 310px;
}

.expenditures-complectation-table__th_count {
  width: 75px;
}

.expenditures-complectation-table__th_price {
  width: 93px;
}

.expenditures-complectation-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
  --td-vertical-padding: 10.5px;
}

.expenditures-complectation-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}
.expenditures-complectation-table__name {
}

.expenditures-complectation-table__icons {
  display: flex;
}
</style>
