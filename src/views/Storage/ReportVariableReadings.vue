<template>
  <section class="timeline__section timeline__readings">
    <div class="timeline__reading-filters">
      <h2>Значения переменных</h2>
      <div class="timeline__filter-options">
        <label class="timeline__system-filter"
          ><YCheckbox
            v-model="changedOnly"
            data-testid="TimelineChangedOnly"
          />{{
            tracks
              ? 'Только изменённые за период'
              : 'Только изменённые за минуту'
          }}</label
        >
        <label class="timeline__system-filter">
          <YCheckbox v-model="showSystem" data-testid="TimelineShowSystem" />
          <span>Показывать системные</span>
        </label>
      </div>
    </div>
    <YTableNew
      class="timeline__table"
      is-show-vertical-scroll
      @unmount-scroll="() => {}"
    >
      <template #head>
        <YHeadTableRowNew>
          <YTableTh scope="col">Переменная</YTableTh>
          <YTableTh scope="col" class="timeline__value">Было</YTableTh>
          <YTableTh scope="col" class="timeline__value">Стало</YTableTh>
          <YTableTh scope="col">График</YTableTh>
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
          <YTableTd class="timeline__value">{{
            formatValue(reading.previousValue, reading.unit)
          }}</YTableTd>
          <YTableTd
            class="timeline__value"
            :title="
              reading.value == null && reading.lastAt != null
                ? 'Значение по замеру ' + sampleTime(reading.lastAt)
                : undefined
            "
          >
            {{
              formatValue(reading.value ?? reading.lastValue, reading.unit) ||
              'Нет замера'
            }}
          </YTableTd>
          <YTableTd>
            <button
              v-if="reading.path"
              type="button"
              class="reading-preview"
              :aria-label="'Открыть график · ' + reading.name"
              aria-haspopup="dialog"
              @click="selectedId = reading.id"
            >
              <svg
                viewBox="0 0 100 24"
                aria-hidden="true"
                preserveAspectRatio="none"
              >
                <path :d="reading.path" />
              </svg>
            </button>
          </YTableTd>
        </YTableRowNew>
      </template>
    </YTableNew>
    <ReadingDetails
      v-if="selected"
      :name="selected.name"
      :unit="selected.unit"
      :period="period || sampleTime(cursor)"
      :points="selected.points"
      :format="formatSelectedValue"
      @close="selectedId = null"
    />
  </section>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue';
import ReadingDetails from './ReadingDetails.vue';
import {
  groupReadingPoints,
  sampleTime,
  seriesShape,
  type ReadingPoint
} from '@/utils/report-series';
import type { ReportSection } from '@/utils/report-export';
import {
  Checkbox as YCheckbox,
  Search as YSearch,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh
} from '@pksep/yui';
import type {
  TimelineWindow,
  TimelineTrack,
  TimelinePoint,
  TimelineVariable
} from '@/api/reports-timeline';
import { replayTimeline, type DisplayReading } from '@/utils/timeline-readings';
const props = defineProps<{
  detail: TimelineWindow | null;
  cursor: number;
  tracks?: TimelineTrack[];
  catalogue?: TimelineVariable[];
  point?: boolean;
  points?: TimelinePoint[];
  period?: string;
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
const periodSummary = computed(
  () => props.tracks !== undefined && !props.point
);

const snapshot = computed(() => {
  const groups = new Map<number, ReadingPoint[]>();
  const rows =
    !periodSummary.value && props.detail
      ? replayTimeline(props.detail, props.cursor, undefined, (id, point) => {
          const group = groups.get(id);
          if (group) group.push(point);
          else groups.set(id, [point]);
        })
      : [];

  return { groups, rows };
});

const series = computed(() =>
  props.points ? groupReadingPoints(props.points) : snapshot.value.groups
);

function precedingChange(
  reading: DisplayReading,
  points: ReadingPoint[]
): number | null {
  const current = reading.value ?? reading.lastValue;
  for (let index = points.length - 1; index >= 0; index--) {
    const point = points[index];
    if (point.at > props.cursor || point.value === null) continue;
    if (point.value !== current) break;
    if (point.previous !== point.value) return point.previous;
  }
  return reading.previousValue;
}

const readings = computed<DisplayReading[]>(() => {
  const tracks = new Map((props.tracks ?? []).map(track => [track.id, track]));
  const definitions = new Map<number, TimelineVariable>();
  for (const variable of [
    ...(props.catalogue ?? []),
    ...(props.detail?.variables ?? []),
    ...tracks.values()
  ]) {
    definitions.set(variable.id, {
      ...variable,
      isSystem: variable.isSystem ?? definitions.get(variable.id)?.isSystem
    });
  }

  const snapshots = new Map<number, DisplayReading>();
  if (!periodSummary.value && props.detail) {
    for (const reading of snapshot.value.rows) {
      snapshots.set(reading.id, reading);
      if (!definitions.has(reading.id)) definitions.set(reading.id, reading);
    }
  }

  return [...definitions.values()].map((variable): DisplayReading => {
    const track = tracks.get(variable.id);
    const reading = snapshots.get(variable.id);
    if (reading) {
      return {
        ...reading,
        previousValue: precedingChange(
          reading,
          snapshot.value.groups.get(reading.id) ?? []
        ),
        isSystem: reading.isSystem ?? variable.isSystem,
        changes: props.tracks ? track?.changes ?? 0 : reading.changes
      };
    }

    const summary = periodSummary.value ? track : undefined;
    return {
      ...variable,
      previousValue: summary?.firstValue ?? null,
      value:
        summary && summary.lastValueAt === summary.lastAt
          ? summary.lastValue ?? null
          : null,
      lastValue: summary?.lastValue ?? null,
      lastAt: summary?.lastValueAt ?? null,
      changedAt: null,
      changes: track?.changes ?? 0
    };
  });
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
        Number(b.lastValue != null) - Number(a.lastValue != null) ||
        a.name.localeCompare(b.name, 'ru', { numeric: true }) ||
        a.id - b.id
    )
    .map(reading => {
      const points = series.value.get(reading.id) ?? [];
      const path = seriesShape(points, 100, 24).path;
      return { ...reading, points, path };
    });
});
const selectedId = ref<number | null>(null);
const selected = computed(() =>
  filteredReadings.value.find(row => row.id === selectedId.value)
);

function formatSelectedValue(value: number | null): string {
  return formatValue(value, selected.value?.unit ?? 'number');
}

function exportSections(): ReportSection[] {
  const rows = filteredReadings.value;
  const label = (row: DisplayReading): string =>
    duplicateNames.value.has(row.name) ? row.name + ' №' + row.id : row.name;
  return [
    {
      name: 'Значения переменных',
      columns: ['Переменная', 'Было', 'Стало'],
      rows: rows.map(row => [
        label(row),
        row.previousValue ?? '',
        row.value ?? row.lastValue ?? 'Нет замера'
      ]),
      sparkPaths: rows.map(row => row.path)
    },
    {
      name: 'Показания переменных',
      columns: ['Переменная', 'Дата и время', 'Было', 'Стало'],
      rows: rows.flatMap(row =>
        row.points.map(p => [
          label(row),
          sampleTime(p.at),
          p.previous ?? '',
          p.value ?? 'Нет замера'
        ])
      )
    }
  ];
}

defineExpose({ exportSections });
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
.timeline__filter-options {
  display: flex;
  flex: 1 1 210px;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin-inline-start: auto;
}
.timeline__value {
  text-align: center;
  font-variant-numeric: tabular-nums;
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
.reading-preview {
  display: block;
  width: 100%;
  min-width: 40px;
  height: 29px;
  padding: 2px;
  border: 0;
  background: transparent;
  color: var(--text-brand, #286acf);
}
.reading-preview:hover,
.reading-preview:focus-visible {
  background: var(--background-light-color);
}
.reading-preview svg {
  display: block;
  width: 100%;
  height: 24px;
}
.reading-preview path {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  vector-effect: non-scaling-stroke;
}
</style>
