<template>
  <ModalRight
    :open="true"
    position="right"
    width="min(680px, 100vw)"
    class="reading-details"
    :aria-label="name"
    data-testid="ReadingDetails"
    @unmount-close="emit('close')"
  >
    <template #title>{{ name }}</template>
    <p class="reading-details__period">{{ period }}</p>
    <dl v-if="chart" class="reading-details__range">
      <div>
        <dt>Минимум</dt>
        <dd>{{ format(chart.min) }}</dd>
      </div>
      <div>
        <dt>Максимум</dt>
        <dd>{{ format(chart.max) }}</dd>
      </div>
    </dl>
    <VChart
      v-if="chart"
      class="reading-details__chart"
      :option="chart.option"
      autoresize
      role="img"
      :aria-label="'График показаний · ' + name"
    />
    <YTableNew
      class="reading-details__table"
      data-testid="ReadingDetails-Table"
      is-show-vertical-scroll
      @unmount-scroll="() => {}"
    >
      <template #head>
        <YHeadTableRowNew>
          <YTableTh scope="col">Время</YTableTh>
          <YTableTh scope="col" class="reading-details__value">Было</YTableTh>
          <YTableTh scope="col" class="reading-details__value">Стало</YTableTh>
        </YHeadTableRowNew>
      </template>
      <template #body>
        <YTableRowNew v-for="(point, index) in points" :key="index">
          <YTableTd>{{ sampleTime(point.at) }}</YTableTd>
          <YTableTd class="reading-details__value">{{
            format(point.previous)
          }}</YTableTd>
          <YTableTd class="reading-details__value">{{
            point.value === null ? 'Нет замера' : format(point.value)
          }}</YTableTd>
        </YTableRowNew>
      </template>
    </YTableNew>
    <template #bottom>
      <div class="reading-details__actions">
        <YButton :type="ButtonTypeEnum.outline" @click="emit('close')"
          >Закрыть</YButton
        >
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import VChart from 'vue-echarts';
import {
  Button as YButton,
  ButtonTypeEnum,
  TableNew as YTableNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableRowNew as YTableRowNew,
  TableTh as YTableTh,
  TableTd as YTableTd
} from '@pksep/yui';
import ModalRight from '@/UI/ModalRight.vue';
import { sensorLineOption } from '@/components/SensorDashboard/sensor-line-option';
import { sampleTime, type ReadingPoint } from '@/utils/report-series';

const props = defineProps<{
  name: string;
  period: string;
  unit: string;
  points: ReadingPoint[];
  format: (value: number | null) => string;
}>();
const emit = defineEmits<{ close: [] }>();

const chart = computed(() => {
  const data: Array<[number, number | '-']> = [];
  let min = Infinity;
  let max = -Infinity;
  let last: number | null = null;
  for (const point of props.points) {
    if (point.value === null) {
      data.push([point.at, '-']);
      last = null;
      continue;
    }
    if (
      last !== null &&
      (!point.connected || (point.previous !== null && point.previous !== last))
    )
      data.push([point.at, '-']);
    if (point.previous !== null && point.previous !== point.value)
      data.push([point.at, point.previous]);

    data.push([point.at, point.value]);
    min = Math.min(min, point.previous ?? point.value, point.value);
    max = Math.max(max, point.previous ?? point.value, point.value);
    last = point.value;
  }
  if (!Number.isFinite(min)) return null;

  const padding = min === max ? 1 : (max - min) * 0.15;
  const option = sensorLineOption({
    name: props.name,
    color: '#6366f1',
    unit: props.unit === 'tons' ? 'т' : '',
    points: data,
    scale: { min: Math.floor(min - padding), max: Math.ceil(max + padding) },
    historical: true
  });

  return { min, max, option };
});
</script>

<style scoped>
.reading-details :deep(.modal-yui-kit__modal-content) {
  width: min(680px, 100vw);
  max-width: 100vw;
}
.reading-details__actions {
  display: flex;
  justify-content: flex-end;
}
.reading-details__period,
.reading-details__range,
.reading-details__range dd {
  margin: 0;
}
.reading-details__range {
  display: flex;
  gap: 32px;
}
.reading-details__period,
.reading-details__range dt {
  color: var(--text-neutral-color);
}
.reading-details__range dd {
  color: var(--text-color);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.reading-details__chart {
  width: 100%;
  height: clamp(175px, 28vh, 280px);
}
.reading-details__table {
  min-width: 0;
  max-height: max(240px, 45vh);
}
.reading-details__table :deep(th),
.reading-details__table :deep(td) {
  padding: 8px 12px;
  vertical-align: middle;
}
.reading-details__value {
  text-align: center;
  font-variant-numeric: tabular-nums;
}
</style>
