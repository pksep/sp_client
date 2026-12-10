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
              <label :id="`stop-label-${index}`" :for="`stop-variable-${index}`">Переменная {{ index + 1 }}</label>
              <Multiselect
                :id="`stop-variable-${index}`"
                v-model="output.variableId"
                class="stop-settings__variable"
                :options="variables"
                value-prop="id"
                label="name"
                track-by="name"
                searchable
                :aria="{ 'aria-labelledby': `stop-label-${index}` }"
                :can-clear="false"
                :can-deselect="false"
                placeholder="Выберите переменную"
                no-options-text="Нет доступных переменных"
                no-results-text="Переменная не найдена"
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
          :size="SizesEnum.small"
          :disabled="saving"
          @click.prevent="save"
          >Сохранить</YButton
        >
      </form>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Button as YButton, SizesEnum } from '@pksep/yui';
import Multiselect from '@vueform/multiselect';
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
  --ms-bg: var(--surface-input-secondary, #eef4ff);
  --ms-border-color: transparent;
  --ms-radius: 5px;
  width: 100%;
  min-width: 0;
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
