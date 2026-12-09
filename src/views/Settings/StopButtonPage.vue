<template>
  <BasePage data-testid="StopButtonPage">
    <template #title>Аварийный Стоп</template>
    <template #default>
      <form v-if="ready" class="stop-settings" @submit.prevent="save">
        <div class="stop-settings__panel">
          <label class="stop-settings__register">
            Регистр кнопки «Аварийный Стоп»
            <input
              v-model.number="inputAddress"
              max="65535"
              min="0"
              step="1"
              type="number"
              required
            />
          </label>
          <div
            v-for="(output, index) in outputs"
            :key="index"
            class="stop-settings__row"
          >
            <div class="stop-settings__field">
              <span>Переменная {{ index + 1 }}</span>
              <YBaseFilter
                class="stop-settings__variable"
                default-option="Выберите переменную"
                is-search
                :title="`Переменная ${index + 1}`"
                :model-value="String(output.variableId)"
                :options="variableOptions"
                @update:model-value="
                  value => (output.variableId = value ? Number(value) : '')
                "
              />
            </div>
            <label>
              Значение {{ index + 1 }}
              <input
                v-model.number="output.value"
                step="any"
                type="number"
                required
              />
            </label>
          </div>
        </div>
        <YButton
          v-if="auth.isAdmin"
          size="small"
          :disabled="saving"
          @click.prevent="save"
          >Сохранить</YButton
        >
      </form>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { BaseFilter as YBaseFilter, Button as YButton } from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import useVariablesApi from '@/api/variables';
import type { IVariable } from '@/stores/interfaces/variable';
import serverApi from '@/utils/api/server-api';
import { showMessage, showRequestError } from '@/utils';
import { useAuthStore } from '@/stores/auth';

interface StopOutput {
  variableId: number;
  value: number;
}

interface StopSettings {
  inputAddress: number;
  outputs: StopOutput[];
}

interface OutputForm {
  variableId: number | '';
  value: number | '';
}

const auth = useAuthStore();
const variablesApi = useVariablesApi();
const variables = ref<IVariable[]>([]);
const variableOptions = computed(() =>
  variables.value.map(variable => ({
    key: String(variable.id),
    value: variable.name
  }))
);
const outputs = ref<OutputForm[]>([]);
const inputAddress = ref<number | ''>('');
const ready = ref(false);
const saving = ref(false);

async function load(): Promise<void> {
  ready.value = false;

  try {
    const [response, options] = await Promise.all([
      serverApi.get('/stop-button/settings'),
      variablesApi.fetchVariables()
    ]);
    if (!response.ok)
      throw new Error('Не удалось загрузить настройки кнопки «Аварийный Стоп»');

    const settings: StopSettings = await response.json();
    inputAddress.value = settings.inputAddress;
    outputs.value = [0, 1].map(
      index => settings.outputs[index] ?? { variableId: '', value: '' }
    );
    variables.value = options.filter(variable => !variable.readOnly);
    ready.value = true;
  } catch (error) {
    showRequestError(
      error,
      'Не удалось загрузить настройки кнопки «Аварийный Стоп»'
    );
  }
}

async function save(): Promise<void> {
  if (saving.value || !auth.isAdmin) return;

  const assignments: StopOutput[] = [];
  for (const row of outputs.value) {
    if (
      row.variableId === '' ||
      row.value === '' ||
      !Number.isFinite(row.value)
    ) {
      showMessage(
        '',
        'Выберите две переменные и укажите значения для обеих',
        'e'
      );
      return;
    }
    assignments.push({ variableId: row.variableId, value: row.value });
  }

  if (
    inputAddress.value === '' ||
    !Number.isInteger(inputAddress.value) ||
    inputAddress.value < 0 ||
    inputAddress.value > 65535
  ) {
    showMessage('', 'Укажите регистр от 0 до 65535', 'e');
    return;
  }

  saving.value = true;
  try {
    const response = await serverApi.put('/stop-button/settings', {
      inputAddress: inputAddress.value,
      outputs: assignments
    });
    if (!response.ok) {
      const body = await response.json();
      throw new Error(body?.message || 'Не удалось сохранить настройки');
    }

    showMessage('', 'Настройки сохранены', 's');
  } catch (error) {
    showRequestError(
      error,
      'Не удалось сохранить настройки кнопки «Аварийный Стоп»'
    );
  } finally {
    saving.value = false;
  }
}

onMounted(load);
</script>

<style scoped>
.stop-settings {
  display: grid;
  gap: 10px;
  width: min(100%, 720px);
}
.stop-settings__panel {
  display: grid;
  gap: 16px;
  padding: 16px;
  border-radius: 5px;
  background: var(--white);
}
.stop-settings__row {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 12px;
}
.stop-settings label,
.stop-settings__field {
  display: grid;
  gap: 6px;
  min-width: 0;
  align-content: start;
  font-size: 14px;
  color: var(--text-color);
}
.stop-settings__register {
  width: min(100%, 300px);
}
.stop-settings input {
  box-sizing: border-box;
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 5px;
  background: var(--surface-input-secondary, #eef4ff);
  font: inherit;
}
.stop-settings input:focus-visible {
  outline: 2px solid var(--text-link, #407bff);
}
.stop-settings__variable {
  width: 100%;
  min-width: 0;
}
.stop-settings__variable :deep(.filter__header) {
  box-sizing: border-box;
  width: 100%;
  max-width: none;
  height: 40px;
  min-height: 40px;
  padding: 0 12px;
  border-radius: 5px;
  background: var(--surface-input-secondary, #eef4ff);
}
.stop-settings__variable :deep(.filter__header-title) {
  display: none;
}
.stop-settings__variable :deep(.filter__header-tooltip),
.stop-settings__variable :deep(.filter__options-badge),
.stop-settings__variable :deep(.badges-text) {
  max-width: 100%;
}
.stop-settings__variable :deep(.filter__options-badge) {
  padding: 0;
  background: transparent;
  font: inherit;
}
.stop-settings__variable :deep(.filter__header)::after {
  content: '';
  margin-inline-start: auto;
  width: 7px;
  height: 7px;
  border: solid currentColor;
  border-width: 0 1px 1px 0;
  transform: translateY(-2px) rotate(45deg);
}
.stop-settings > button {
  justify-self: end;
}
@media (max-width: 560px) {
  .stop-settings__row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
