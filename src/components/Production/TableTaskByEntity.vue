<template>
  <YTable class="table-task-by-entity" :data-testid>
    <template #head>
      <YHeadTableRow
        class="table-task-by-entity__head-row"
        :data-testid="`${dataTestid}-HeadRow}`"
      >
        <YTableTh
          class="table-task-by-entity__th table-task-by-entity__th_number"
          :data-testid="`${dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-task-by-entity__th table-task-by-entity__th_number-pt"
          :data-testid="`${dataTestid}-HeadRow-NumberPT`"
        >
          Номер ПЗ
        </YTableTh>

        <YTableTh
          class="table-task-by-entity__th table-task-by-entity__th_date-create"
          :data-testid="`${dataTestid}-HeadRow-DateCreate`"
        >
          Дата создания
        </YTableTh>

        <YTableTh
          class="table-task-by-entity__th table-task-by-entity__th_pt-to-assembly-metal"
          :data-testid="`${dataTestid}-HeadRow-PTToAssemblyMetal`"
        >
          ПЗ на сборку/МО
        </YTableTh>

        <YTableTh
          class="table-task-by-entity__th table-task-by-entity__th_execution-time"
          :data-testid="`${dataTestid}-HeadRow-ExecutionTime`"
        >
          Время выполнения ч/мин
        </YTableTh>

        <YTableTh
          class="table-task-by-entity__th table-task-by-entity__th_total-percent"
          :data-testid="`${dataTestid}-HeadRow-TotalPercent`"
        >
          Общий % выполнения
        </YTableTh>

        <YTableTh
          class="table-task-by-entity__th table-task-by-entity__th_date-execution"
          :data-testid="`${dataTestid}-HeadRow-DateExecution`"
        >
          Дата выполнения
        </YTableTh>

        <YTableTh
          class="table-task-by-entity__th table-task-by-entity__th_description"
          :data-testid="`${dataTestid}-HeadRow-Description`"
        >
          Описание
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in items"
        :key="item.id"
        class="table-task-by-entity__row"
        :data-testid="`${dataTestid}-Row${item.id}`"
      >
        <!-- № -->
        <YTableTd
          class="table-task-by-entity__td center"
          :data-testid="`${dataTestid}-Row${item.id}-Number`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- Номер ПЗ -->
        <YTableTd
          class="table-task-by-entity__td center"
          :data-testid="`${dataTestid}-Row${item.id}-NumberPT`"
        >
          {{ item.id }}
        </YTableTd>

        <!-- Дата создания -->
        <YTableTd
          class="table-task-by-entity__td"
          :data-testid="`${dataTestid}-Row${item.id}-DateCreate`"
        >
          {{ item.dateCreate }}
        </YTableTd>

        <!-- ПЗ на сборку/МО -->
        <YTableTd
          class="table-task-by-entity__td"
          :data-testid="`${dataTestid}-Row${item.id}-PTToAssemblyMetal`"
        >
          <div
            class="table-task-by-entity__wrapper"
            :data-testid="`${dataTestid}-Row${item.id}-PTToAssemblyMetal-Type`"
          >
            <YBadges
              class="table-task-by-entity__badges"
              type="contrast-blue"
              disabled
              :data-testid="`${dataTestid}-Row${item.id}-PTToAssemblyMetal-Type`"
              :text="item.type"
            />
          </div>
        </YTableTd>

        <!-- Время выполнения ч/мин -->
        <YTableTd
          class="table-task-by-entity__td center"
          :data-testid="`${dataTestid}-Row${item.id}-ExecutionTime`"
        >
          {{ item.timeExecution }}
        </YTableTd>

        <!-- Общий % выполнения -->
        <YTableTd
          class="table-task-by-entity__td"
          :data-testid="`${dataTestid}-Row${item.id}-TotalPercent`"
        >
          <div
            class="table-task-by-entity__wrapper"
            :data-testid="`${dataTestid}-Row${item.id}-TotalPercent-Wrapper`"
          >
            <div
              class="table-task-by-entity__percent-wrapper"
              :data-testid="`${dataTestid}-Row${item.id}-TotalPercent-PercentWrapper`"
            >
              <YCircularProgress
                class="table-task-by-entity__progress"
                :data-testid="`${dataTestid}-Row${item.id}-TotalPercent-Progress`"
                :percent="item.totalPercent"
              />

              <div
                class="table-task-by-entity__percent"
                :data-testid="`${dataTestid}-Row${item.id}-TotalPercent-Percent`"
              >
                {{ item.totalPercent }} %
              </div>
            </div>
          </div>
        </YTableTd>

        <!-- Дата выполнения -->
        <YTableTd
          class="table-task-by-entity__td center"
          :data-testid="`${dataTestid}-Row${item.id}-DateExecution`"
        >
          {{ item.dateExecution }}
        </YTableTd>

        <!-- Описание -->
        <YTableTd
          class="table-task-by-entity__td"
          :data-testid="`${dataTestid}-Row${item.id}-Description`"
        >
          {{ item.description }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITableTaskByEntityProps } from '@/components/Production/interface';

defineOptions({
  name: 'TableTaskByEntity'
});

withDefaults(defineProps<ITableTaskByEntityProps>(), {
  dataTestid: 'TableTaskByEntity'
});
</script>

<style scoped>
.table-task-by-entity {
  color: var(--text-color);
}
.table-task-by-entity__head-row {
}

th.table-task-by-entity__th {
  --th-horizontal-padding: 4px;
  line-height: 100%;
  height: 80px;
}
.table-task-by-entity__th_number {
  width: 45px;
}

.table-task-by-entity__th_number-pt,
.table-task-by-entity__th_date-create,
.table-task-by-entity__th_pt-to-assembly-metal {
  width: 90px;
}

.table-task-by-entity__th_execution-time,
.table-task-by-entity__th_total-percent,
.table-task-by-entity__th_date-execution {
  width: 100px;
}

.table-task-by-entity__th_description {
  width: 296px;
}

.table-task-by-entity__row {
}

.table-task-by-entity__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.table-task-by-entity__wrapper {
  display: flex;
  justify-content: center;
}

.table-task-by-entity__badges {
}

.table-task-by-entity__percent-wrapper {
  display: flex;
  justify-content: space-between;
  width: 7.5ch;
}

.table-task-by-entity__progress {
}

.table-task-by-entity__percent {
}
</style>
