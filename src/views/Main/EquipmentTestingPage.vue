<template>
  <BasePage
    class="equipment-testing viewport-table-page"
    data-testid="EquipmentTesting"
  >
    <template #title>Тестирование</template>
    <span v-if="loading" role="status">Загрузка…</span>
    <YTableNew
      class="equipment-testing__table"
      is-show-horizontal-scroll
      is-show-vertical-scroll
      :aria-busy="loading"
    >
      <template #head>
        <YHeadTableRowNew>
          <YTableTh v-for="column in columns" :key="column" scope="col">{{
            column
          }}</YTableTh>
        </YHeadTableRowNew>
      </template>
      <template #body>
        <YTableRowNew
          v-for="row in channels"
          :key="row.key"
          :data-testid="`Testing-${row.key}`"
        >
          <YTableTd>
            {{ row.name }}
            <small
              v-if="row.description"
              class="equipment-testing__description"
              >{{ row.description }}</small
            >
          </YTableTd>
          <YTableTd>{{ typeLabel(row) }}</YTableTd>
          <YTableTd>{{ row.plcName }}</YTableTd>
          <YTableTd>{{ row.register ?? 'Не задан' }}</YTableTd>
          <YTableTd>
            <YBadges
              disabled
              readonly
              :text="connectionLabel(readings[row.key])"
              :type="connectionColor(readings[row.key])"
            />
          </YTableTd>
          <YTableTd class="equipment-testing__center">
            <output
              aria-live="off"
              class="equipment-testing__reading"
              :aria-label="`Текущее значение: ${row.name}`"
              >{{ valueLabel(row) }}</output
            >
          </YTableTd>
          <YTableTd class="equipment-testing__center">
            <template v-if="row.writable">
              <OnOffSwitch
                class="equipment-testing__toggle"
                role="group"
                :aria-label="`Команда теста: ${row.name}`"
                :disable-on="readings[row.key] == null"
                :disabled="pending !== null"
                :model-value="commandValue(row)"
                @update:model-value="enabled => send(row, enabled)"
              />
              <small v-if="pending === row.key" role="status"
                >Проверка команды…</small
              >
              <small
                v-else-if="
                  requested[row.key] !== undefined &&
                  readings[row.key] !== requested[row.key]
                "
                class="equipment-testing__error"
                >Состояние не подтверждено</small
              >
            </template>
          </YTableTd>
        </YTableRowNew>
      </template>
    </YTableNew>
  </BasePage>
</template>

<script setup lang="ts">
import {
  Badges as YBadges,
  BadgesTypeEnum,
  HeadTableRowNew as YHeadTableRowNew,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import OnOffSwitch from '@/UI/OnOffSwitch/OnOffSwitch.vue';
import { useEquipmentTesting, type TestChannel } from './useEquipmentTesting';

const columns = [
  'Название',
  'Тип',
  'Контроллер',
  'Регистр',
  'Связь с контроллером',
  'Текущее значение',
  'Команда теста'
];

const { channels, readings, requested, pending, loading, send } =
  useEquipmentTesting();

function typeLabel(row: TestChannel): string {
  if (row.kind === 'output')
    return row.binary ? 'Дискретный выход' : 'Аналоговый выход';
  if (row.kind === 'input')
    return row.binary ? 'Дискретный вход' : 'Аналоговый вход';

  return row.binary ? 'Флаг' : 'Числовая переменная';
}

function commandValue(row: TestChannel): boolean | null {
  const value = requested.value[row.key] ?? readings.value[row.key];

  return typeof value === 'boolean' ? value : null;
}

function connectionColor(
  value: number | boolean | null | undefined
): BadgesTypeEnum {
  if (value === undefined) return BadgesTypeEnum.default;

  return value === null ? BadgesTypeEnum.red : BadgesTypeEnum.green;
}

function connectionLabel(value: number | boolean | null | undefined): string {
  if (value === undefined) return 'Проверяется';
  return value === null ? 'Нет ответа' : 'Есть связь';
}

function valueLabel(row: TestChannel): string {
  const value = readings.value[row.key];
  if (value == null) return 'Нет данных';
  if (typeof value === 'boolean' && row.kind === 'output')
    return value ? 'Вкл' : 'Выкл';
  if (typeof value === 'boolean') return String(Number(value));

  return row.unit ? `${value} ${row.unit}` : String(value);
}
</script>

<style scoped>
.equipment-testing,
.equipment-testing__table {
  min-width: 0;
}

.equipment-testing__table {
  flex: 1;
  min-height: 0;
  --th-vertical-padding: 14px;
  --th-horizontal-padding: 6px;
  --td-vertical-padding: 6px;
  --td-horizontal-padding: 8px;
}

.equipment-testing__table :deep(.table__table) {
  min-width: 1000px;
}

.equipment-testing__table :deep(th:first-child) {
  width: 22%;
}

.equipment-testing__table :deep(th:nth-child(4)) {
  width: 8%;
}

.equipment-testing__table :deep(th:last-child) {
  width: 16%;
}

.equipment-testing small {
  display: block;
  margin-top: 3px;
}

.equipment-testing__description {
  color: var(--text-secondary);
}

.equipment-testing__reading {
  display: inline-block;
  min-width: 6ch;
  padding: 5px 8px;
  border-radius: 4px;
  background: var(--surface-input-secondary, var(--background-light-color));
  font-variant-numeric: tabular-nums;
}

.equipment-testing__center {
  text-align: center;
  vertical-align: middle;
}

.equipment-testing__toggle {
  max-width: 160px;
  height: 48px;
  margin-inline: auto;
}

.equipment-testing__error {
  color: var(--text-danger, #b91c1c);
}
</style>
