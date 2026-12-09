<template>
  <BasePage class="equipment-testing" data-testid="EquipmentTesting">
    <template #title>Тестирование</template>
    <template #default>
      <div v-if="loadError" class="equipment-testing__error" role="alert">
        {{ loadError }}
        <YButton @click="load">Повторить</YButton>
      </div>
      <span v-if="loading" role="status">Загрузка…</span>
      <div class="equipment-testing__table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Название</th>
              <th scope="col">Тип</th>
              <th scope="col">Контроллер</th>
              <th scope="col">Регистр</th>
              <th scope="col">Связь с контроллером</th>
              <th scope="col">Текущее значение</th>
              <th scope="col">Команда теста</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in channels"
              :key="row.key"
              :data-testid="`Testing-${row.key}`"
            >
              <td>
                {{ row.name }}
                <small v-if="row.description">{{ row.description }}</small>
              </td>
              <td>{{ typeLabel(row) }}</td>
              <td>{{ row.plcName }}</td>
              <td>{{ row.register ?? 'Не задан' }}</td>
              <td>
                <span
                  class="equipment-testing__status"
                  :class="{
                    'equipment-testing__status--online':
                      readings[row.key] != null,
                    'equipment-testing__status--offline':
                      readings[row.key] === null
                  }"
                >
                  {{ connectionLabel(readings[row.key]) }}
                </span>
              </td>
              <td>
                <output
                  aria-live="off"
                  class="equipment-testing__reading"
                  :aria-label="`Текущее значение: ${row.name}`"
                  >{{ valueLabel(row) }}</output
                >
              </td>
              <td>
                <template v-if="row.writable">
                  <div
                    class="equipment-testing__switch"
                    role="group"
                    :aria-label="`Команда теста: ${row.name}`"
                  >
                    <button
                      type="button"
                      :aria-pressed="requested[row.key] === true"
                      :disabled="pending !== null || readings[row.key] == null"
                      @click="send(row, true)"
                    >
                      Вкл
                    </button>
                    <button
                      type="button"
                      :aria-pressed="requested[row.key] !== true"
                      :disabled="pending !== null"
                      @click="send(row, false)"
                    >
                      Выкл
                    </button>
                  </div>
                  <small v-if="pending === row.key" role="status"
                    >Проверка команды…</small
                  >
                  <small
                    v-else-if="commandErrors[row.key]"
                    class="equipment-testing__error"
                    role="alert"
                    >{{ commandErrors[row.key] }}</small
                  >
                  <small
                    v-else-if="
                      requested[row.key] !== undefined &&
                      readings[row.key] !== requested[row.key]
                    "
                    class="equipment-testing__error"
                  >
                    Состояние не подтверждено
                  </small>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { Button as YButton } from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useEquipmentTesting, type TestChannel } from './useEquipmentTesting';

const {
  channels,
  readings,
  requested,
  commandErrors,
  pending,
  loadError,
  loading,
  load,
  send
} = useEquipmentTesting();

function typeLabel(row: TestChannel): string {
  if (row.kind === 'output')
    return row.binary ? 'Дискретный выход' : 'Аналоговый выход';
  if (row.kind === 'input')
    return row.binary ? 'Дискретный вход' : 'Аналоговый вход';

  return row.binary ? 'Флаг' : 'Числовая переменная';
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
.equipment-testing__table-wrap {
  max-width: 100%;
  overflow-x: auto;
}
.equipment-testing table {
  width: 100%;
  border-collapse: collapse;
  background: var(--white, #fff);
}
.equipment-testing th,
.equipment-testing td {
  text-align: left;
  vertical-align: middle;
  padding: 8px 12px;
  border: 0;
  border-bottom: 1px solid #e5e7eb;
}
.equipment-testing th {
  background: var(--background-light-color, #f3f4f6);
  font-weight: 500;
}
.equipment-testing small {
  display: block;
  margin-top: 3px;
  color: #555f70;
}
.equipment-testing__status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
.equipment-testing__status::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #8992a0;
}
.equipment-testing__status--online::before {
  background: #15803d;
}
.equipment-testing__status--offline::before {
  background: #b91c1c;
}
.equipment-testing__switch {
  display: inline-flex;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  overflow: hidden;
}
.equipment-testing__reading {
  display: inline-block;
  min-width: 6ch;
  padding: 5px 8px;
  border-radius: 4px;
  background-color: var(
    --surface-input-secondary,
    var(--background-light-color)
  );
  font-variant-numeric: tabular-nums;
}
.equipment-testing__switch button {
  padding: 6px 10px;
  color: inherit;
  background: white;
  border: 0;
  font: inherit;
  cursor: pointer;
}
.equipment-testing__switch button[aria-pressed='true'] {
  background: #e2e8f0;
}
.equipment-testing__switch button:first-child[aria-pressed='true'] {
  background: #166534;
  color: white;
}
.equipment-testing__switch button:disabled {
  opacity: 0.6;
  cursor: default;
}
.equipment-testing .equipment-testing__error {
  color: #b91c1c;
}
</style>
