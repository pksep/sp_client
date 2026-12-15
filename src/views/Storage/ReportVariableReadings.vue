<template>
  <section class="timeline__section timeline__readings">
    <div class="timeline__reading-filters">
      <h2>Значения переменных</h2>
      <div class="timeline__filter-options">
        <label class="timeline__system-filter">
          <YCheckbox v-model="changedOnly" data-testid="TimelineChangedOnly" />
          <span>Изменённые</span>
        </label>
        <label class="timeline__system-filter">
          <YCheckbox v-model="showSystem" data-testid="TimelineShowSystem" />
          <span>Системные</span>
        </label>
      </div>
    </div>
    <YTableNew
      class="timeline__table"
      :aria-busy="loading"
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
        <YTableRowNew v-if="loading">
          <YTableTd :colspan="4">
            <YLoader
              class="timeline__loading"
              role="status"
              aria-label="Загрузка значений переменных"
              data-testid="TimelineReadingsLoader"
            />
          </YTableTd>
        </YTableRowNew>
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
          <YTableTd>{{ reading.label }}</YTableTd>
          <YTableTd class="timeline__value">
            {{ reportCellText(reading.before) }}
          </YTableTd>
          <YTableTd
            class="timeline__value"
            :title="
              reading.value == null && reading.lastAt != null
                ? 'Значение по замеру ' + sampleTime(reading.lastAt)
                : undefined
            "
          >
            {{ reportCellText(reading.after) }}
          </YTableTd>
          <YTableTd v-observe-trend="reading.id">
            <button
              v-if="reading.hasHistory.value"
              :aria-busy="openingId === reading.id"
              type="button"
              class="reading-preview"
              :aria-label="'Открыть график · ' + reading.name"
              aria-haspopup="dialog"
              @click="openDetails(reading.id)"
            >
              <svg
                viewBox="0 0 100 24"
                aria-hidden="true"
                preserveAspectRatio="none"
              >
                <path v-if="visible.has(reading.id) && (!deferredPoints || trendCache.has(reading.id))" :d="reading.chart.value.path" />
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
      :points="detailPoints"
      :source="selected.source.value"
      :initial="selected.initial"
      :format="formatSelectedValue"
      @close="selectedId = null"
    />
  </section>
</template>
<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue';
import { showMessage } from '@/utils';
import {
  groupReadingPoints,
  periodTrendPath,
  resolveReadingPoints,
  sampleTime,
  seriesShape,
  type DisplayReadingPoint,
  type ReadingPoint
} from '@/utils/report-series';
import {
  reportCellText,
  type ReportCell,
  type ReportSection
} from '@/utils/report-export';
import {
  Checkbox as YCheckbox,
  Loader as YLoader,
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
import { useVisibleTrends } from './useVisibleTrends';
const ReadingDetails = defineAsyncComponent(() => import('./ReadingDetails.vue'));
const props = defineProps<{
  detail: TimelineWindow | null;
  from: number;
  to?: number;
  cursor: number;
  tracks?: TimelineTrack[];
  catalogue?: TimelineVariable[];
  point?: boolean;
  loading?: boolean;
  points?: TimelinePoint[];
  deferredPoints?: boolean;
  pointsUntil?: number;
  periodKey?: string;
  userId?: string;
  period?: string;
}>();
const { visible, observe: vObserveTrend, cache: trendCache, load: loadTrends, trim } = useVisibleTrends(
  () => props.periodKey ?? '', () => Boolean(props.deferredPoints),
  () => props.from, () => props.pointsUntil ?? props.from, () => props.userId ?? ''
);
const showSystem = ref(true),
  changedOnly = ref(false),
  search = ref('');
const numbers = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 6 });
function formatValue(value: number, unit: string): string {
  return numbers.format(value) + (unit === 'tons' ? ' т' : '');
}

function readingCell(value: number, unit: string): ReportCell {
  const fraction = numbers.formatToParts(value).find(part => part.type === 'fraction');
  const decimals = fraction ? '.' + '0'.repeat(fraction.value.length) : '';
  return { value, text: formatValue(value, unit), numberFormat: '#,##0' + decimals + (unit === 'tons' ? '" т"' : '') };
}
const periodSummary = computed(
  () => props.tracks !== undefined && !props.point
);

const pointFrom = computed(() => Math.max(props.from, Math.floor(props.cursor / 60_000) * 60_000));

const snapshot = computed(() => {
  const groups = new Map<number, ReadingPoint[]>();
  const rows =
    !periodSummary.value && props.detail
      ? replayTimeline(props.detail, props.cursor, pointFrom.value, (id, point) => {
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

const minuteBaseline = computed(() => {
  if (periodSummary.value || !props.detail) return new Map<number, number | null>();

  const prior = replayTimeline(props.detail, pointFrom.value - 1);

  return new Map(prior.map(row => [row.id, row.lastValue]));
});

function precedingChange(
  reading: DisplayReading,
  points: ReadingPoint[]
): number | null {
  const current = reading.value ?? reading.lastValue;
  for (let index = points.length - 1; index >= 0; index--) {
    const point = points[index];
    if (point.at > props.cursor || point.value === null) continue;
    if (point.value !== current) break;
    if (point.previous !== point.value) return point.previous ?? reading.previousValue;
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
        previousValue: reading.changes ? precedingChange(
          reading,
          snapshot.value.groups.get(reading.id) ?? []
        ) : reading.lastValue,
        isSystem: reading.isSystem ?? variable.isSystem
      };
    }

    const summary = periodSummary.value ? track : undefined;
    const points = periodSummary.value ? series.value.get(variable.id) : undefined;
    const first = points?.find(point => point.value !== null || point.previous !== null);
    const last = points?.findLast(point => point.value !== null);
    const before = summary?.firstValue !== undefined ? summary.firstValue :
      first?.previous ?? (first?.at === props.from ? first.value : null) ??
      (summary?.lastValueAt != null && summary.lastValueAt <= props.from ? summary.lastValue : null);
    return {
      ...variable,
      previousValue: before ?? null,
      value:
        summary && summary.lastValueAt === summary.lastAt && summary.lastAt >= props.from
          ? summary.lastValue ?? null
          : null,
      lastValue: summary?.lastValue ?? last?.value ?? null,
      lastAt: summary?.lastValueAt ?? last?.at ?? null,
      changedAt: null,
      changes: summary?.changes ?? 0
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
  if (props.loading || (!periodSummary.value && !props.detail)) return [];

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
        Number(b.changes > 0) - Number(a.changes > 0) ||
        Number(b.lastValue != null) - Number(a.lastValue != null) ||
        a.name.localeCompare(b.name, 'ru', { numeric: true }) ||
        a.id - b.id
    )
    .map(reading => {
      const rawPoints =
        series.value.get(reading.id) ??
        snapshot.value.groups.get(reading.id) ??
        [];
      const initial = periodSummary.value
        ? reading.previousValue
        : minuteBaseline.value.get(reading.id);
      const start = reading.previousValue ?? initial ?? 0;
      const end = reading.value ?? reading.lastValue ?? start;
      const source = computed(() =>
        props.deferredPoints
          ? trendCache.get(reading.id)?.points ?? []
          : rawPoints
      );
      const hasHistory = computed(
        () =>
          source.value.length > 0 ||
          reading.previousValue != null ||
          reading.lastValue != null
      );
      const chart = computed(() => {
        const points = resolveReadingPoints(source.value, initial ?? 0);
        const path =
          periodSummary.value && props.to !== undefined && hasHistory.value
            ? periodTrendPath(points, props.from, props.to, start, end)
            : seriesShape(points, 100, 24).path;

        return { points, path };
      });
      const label = duplicateNames.value.has(reading.name)
        ? reading.name + ' №' + reading.id
        : reading.name;

      return {
        ...reading,
        initial: initial ?? null,
        start,
        end,
        chart,
        source,
        hasHistory,
        label,
        before: readingCell(start, reading.unit),
        after: readingCell(end, reading.unit)
      };
    });
});
const selectedId = ref<number | null>(null);
const selected = computed(() =>
  filteredReadings.value.find(row => row.id === selectedId.value)
);

const openingId = ref<number | null>(null);

watch(
  () => props.periodKey,
  (): void => {
    openingId.value = null;
    selectedId.value = null;
  }
);

async function openDetails(id: number): Promise<void> {
  if (openingId.value === id) return;

  openingId.value = id;
  try {
    if (props.deferredPoints) {
      await loadTrends([id], props.pointsUntil ?? props.from);
    }
    if (openingId.value === id) selectedId.value = id;
  } catch (error: unknown) {
    if (
      openingId.value === id &&
      !(error instanceof DOMException && error.name === 'AbortError')
    ) {
      showMessage(
        '',
        'Не удалось загрузить график. Нажмите на него ещё раз.',
        'e'
      );
    }
  } finally {
    if (openingId.value === id) openingId.value = null;
  }
}

const detailPoints = computed((): DisplayReadingPoint[] => {
  const row = selected.value;
  if (!row) return [];

  const points = row.chart.value.points;
  const from = props.from;
  const to = props.to ?? props.cursor;
  if (points.length > 1 || to <= from) return points;

  const first = points[0];
  const start = first?.previous ?? row.start;
  const end = first?.value ?? row.end;
  const result: DisplayReadingPoint[] = [];

  if (!first || first.at > from) {
    result.push({ at: from, previous: start, value: start, connected: false });
  }
  if (first) result.push({ ...first, connected: true });
  if (!first || first.at < to) {
    result.push({
      at: to,
      previous: end,
      value: end,
      connected: !!first || start === end
    });
  }

  return result;
});

function formatSelectedValue(value: number): string {
  return formatValue(value, selected.value?.unit ?? 'number');
}

function exportSection(): ReportSection {
  const rows = filteredReadings.value;

  return {
    name: 'Значения переменных',
    columns: ['Переменная', 'Было', 'Стало'],
    rows: rows.map(row => [row.label, row.before, row.after]),
    sparkPaths: rows.map(row => row.chart.value.path)
  };
}

async function completeSection(): Promise<ReportSection> {
  if (!props.deferredPoints) return exportSection();

  const rows = filteredReadings.value;
  const until = props.pointsUntil ?? props.from;
  const section: ReportSection = {
    name: 'Значения переменных', columns: ['Переменная', 'Было', 'Стало'],
    rows: rows.map(row => [row.label, row.before, row.after])
  };
  const paths: string[] = [];
  for (let i = 0; i < rows.length; i += 64) {
    const batch = rows.slice(i, i + 64);
    await loadTrends(batch.map(row => row.id), until, (): void => {
      paths.push(...batch.map(row => row.chart.value.path));
      trim();
    });
  }

  return { ...section, sparkPaths: paths };
}

defineExpose({ exportSection, completeSection });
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
  flex: 1 1 auto;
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
.timeline__loading {
  flex-direction: row;
  justify-content: center;
  height: 36px;
  padding: 0;
  overflow: hidden;
}
.timeline__loading :deep(.loader__span) {
  margin: 0;
  font-size: 14px;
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
