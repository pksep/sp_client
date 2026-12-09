<template>
  <section class="timeline__section timeline__readings">
    <div class="timeline__reading-filters">
      <h2>Значения переменных</h2>
      <label class="timeline__system-filter"
        ><YCheckbox
          v-model="changedOnly"
          data-testid="TimelineChangedOnly"
        />Только изменённые за минуту</label
      >
      <label class="timeline__system-filter">
        <YCheckbox v-model="showSystem" data-testid="TimelineShowSystem" />
        <span>Показывать системные</span>
      </label>
    </div>
    <YTableNew
      class="timeline__table"
      is-show-vertical-scroll
      @unmount-scroll="() => {}"
    >
      <template #head>
        <YHeadTableRowNew>
          <YTableTh scope="col">Переменная</YTableTh>
          <YTableTh scope="col">Было</YTableTh
          ><YTableTh scope="col">На выбранное время</YTableTh
          ><YTableTh scope="col">Изменений</YTableTh>
        </YHeadTableRowNew>
      </template>
      <template #search>
        <YSearch
          v-model="search"
          placeholder="Поиск переменной"
          data-testid="TimelineSearch"
        />
      </template>
      <template #body>
        <YTableRowNew
          v-for="reading in filteredReadings"
          :key="reading.id"
          :type="
            reading.changedAt !== null &&
            Math.floor(reading.changedAt / 1000) === Math.floor(cursor / 1000)
              ? 'selected'
              : 'default'
          "
        >
          <YTableTd
            >{{ reading.name }}
            <small v-if="duplicateNames.has(reading.name)"
              >№{{ reading.id }}</small
            ></YTableTd
          >
          <YTableTd>{{
            formatValue(reading.previousValue, reading.unit)
          }}</YTableTd>
          <YTableTd
            >{{
              reading.value != null
                ? formatValue(reading.value, reading.unit)
                : detail
                  ? reading.unavailable
                    ? 'Нет связи'
                    : 'Нет данных'
                  : ''
            }}
            <small v-if="reading.value == null && reading.lastAt != null"
              >Последнее: {{ formatValue(reading.lastValue, reading.unit) }} ·
              {{ new Date(reading.lastAt).toLocaleString('ru-RU') }}</small
            >
            <small v-if="reading.archived">архив графика</small> </YTableTd
          ><YTableTd>{{ reading.changes || '' }}</YTableTd>
        </YTableRowNew>
      </template>
    </YTableNew>
  </section>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  Checkbox as YCheckbox,
  Search as YSearch,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh
} from '@pksep/yui';
import type { TimelineWindow, TimelineVariable } from '@/api/reports-timeline';
import { replayTimeline, type DisplayReading } from '@/utils/timeline-readings';
const props = defineProps<{
  detail: TimelineWindow | null;
  cursor: number;
  definitions?: TimelineVariable[];
}>();
const showSystem = ref(true),
  changedOnly = ref(false),
  search = ref('');
const numbers = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 6 });
function formatValue(value: number | null, unit: string): string {
  return value == null
    ? ''
    : numbers.format(value) + (unit === 'tons' ? ' т' : '');
}
const readings = computed(() => {
  const available = new Map<number, DisplayReading>();
  for (const variable of [
    ...(props.definitions ?? []),
    ...(props.detail?.variables ?? [])
  ]) {
    available.set(variable.id, {
      id: variable.id,
      name: variable.name,
      unit: variable.unit,
      isSystem: variable.isSystem ?? available.get(variable.id)?.isSystem,
      value: null,
      changes: 0,
      previousValue: null,
      lastValue: null,
      lastAt: null,
      changedAt: null
    });
  }
  if (props.detail) {
    for (const reading of replayTimeline(props.detail, props.cursor))
      available.set(reading.id, {
        ...reading,
        isSystem: reading.isSystem ?? available.get(reading.id)?.isSystem
      });
  }

  return [...available.values()];
});
const duplicateNames = computed(() => {
  const names = new Set<string>();
  const duplicates = new Set<string>();
  for (const reading of readings.value) {
    if (names.has(reading.name)) duplicates.add(reading.name);
    names.add(reading.name);
  }

  return duplicates;
});
const filteredReadings = computed(() => {
  const term = search.value.trim().toLocaleLowerCase('ru');

  return readings.value
    .filter(
      reading =>
        (showSystem.value || !reading.isSystem) &&
        (!changedOnly.value || reading.changes > 0) &&
        reading.name.toLocaleLowerCase('ru').includes(term)
    )
    .sort(
      (a, b) =>
        a.name.localeCompare(b.name, 'ru', { numeric: true }) || a.id - b.id
    );
});
</script>
<style scoped>
.timeline__section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  min-width: 0;
}
.timeline__section h2 {
  font-size: 16px;
  margin: 0;
}
.timeline__reading-filters,
.timeline__system-filter {
  display: flex;
  align-items: center;
  gap: 6px;
}
.timeline__reading-filters {
  flex-wrap: wrap;
}
.timeline__system-filter {
  font-size: 14px;
  cursor: pointer;
}
.timeline__table {
  min-height: 0;
  flex: 1;
}
.timeline__table small {
  display: block;
  color: var(--text-neutral-color);
}
</style>
