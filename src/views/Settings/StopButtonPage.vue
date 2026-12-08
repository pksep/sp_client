<template>
  <BasePage>
    <template #title>Аварийный Стоп</template>
    <template #default>
      <div v-if="loadError" role="alert">
        {{ loadError }}
        <YButton size="small" @click="load">Повторить</YButton>
      </div>
      <form v-else-if="ready" class="stop-settings" @submit.prevent="save">
        <label>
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
          <label>
            Переменная {{ index + 1 }}
            <select v-model.number="output.variableId" required>
              <option value="" disabled>Выберите переменную</option>
              <option
                v-for="variable in variables"
                :key="variable.id"
                :value="variable.id"
              >
                {{ variable.name }}
              </option>
            </select>
          </label>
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
        <p v-if="saveError" role="alert">{{ saveError }}</p>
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
import { onMounted, ref } from 'vue';
import { Button as YButton } from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import useVariablesApi from '@/api/variables';
import type { IVariable } from '@/stores/interfaces/variable';
import serverApi from '@/utils/api/server-api';
import { showMessage } from '@/utils';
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
const loadError = ref('');
const saveError = ref('');

async function load(): Promise<void> {
  ready.value = false;
  loadError.value = '';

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
    loadError.value =
      error instanceof Error ? error.message : 'Не удалось загрузить настройки';
  }
}

async function save(): Promise<void> {
  if (saving.value || !auth.isAdmin) return;

  saveError.value = '';
  const assignments: StopOutput[] = [];
  for (const row of outputs.value) {
    if (
      row.variableId === '' ||
      row.value === '' ||
      !Number.isFinite(row.value)
    ) {
      saveError.value = 'Выберите две переменные и укажите значения для обеих';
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
    saveError.value = 'Укажите регистр от 0 до 65535';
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
    saveError.value =
      error instanceof Error ? error.message : 'Не удалось сохранить настройки';
  } finally {
    saving.value = false;
  }
}

onMounted(load);
</script>

<style scoped>
.stop-settings {
  display: grid;
  gap: 16px;
  width: min(100%, 680px);
}
.stop-settings__row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.stop-settings label {
  display: grid;
  gap: 5px;
}
.stop-settings input,
.stop-settings select {
  min-width: 10em;
  padding: 7px;
  border: 1px solid #aeb7c1;
  border-radius: 4px;
  font: inherit;
}
.stop-settings > label,
.stop-settings > button {
  justify-self: start;
}
.stop-settings [role='alert'] {
  color: var(--error-color, #b42318);
}
</style>
