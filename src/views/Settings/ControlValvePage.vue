<template>
  <BasePage class="control-valve-page" data-testid="ControlValvePage">
    <template #title>Регулировочный клапан</template>

    <template #default>
      <div class="control-valve-page__content">
        <div class="control-valve-page__column">
          <div class="control-valve-page__list-wrapper">
            <YTableNew
              class="control-valve-page__table"
              is-show-vertical-scroll
              @unmount-scroll="() => {}"
            >
              <template #head>
                <YHeadTableRowNew class="control-valve-page__head-row">
                  <YTableTh
                    class="control-valve-page__th control-valve-page__cell-name"
                  >
                    Название
                  </YTableTh>

                  <YTableTh
                    class="control-valve-page__th control-valve-page__cell-value"
                  >
                    Значение
                  </YTableTh>

                  <YTableTh
                    class="control-valve-page__th control-valve-page__cell-unit"
                  >
                    ЕИ
                  </YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #body>
                <YTableRowNew
                  v-for="row in rows"
                  :key="row.key"
                  class="control-valve-page__row"
                  :data-testid="`ControlValvePage-Row-${row.key}`"
                >
                  <YTableTd class="control-valve-page__td">
                    {{ row.label }}
                  </YTableTd>

                  <YTableTd
                    class="control-valve-page__td control-valve-page__value-cell"
                  >
                    <YInputNumber
                      class="control-valve-page__input"
                      size="small"
                      :data-testid="`ControlValvePage-${row.key}`"
                      :min="0"
                      :model-value="state.form[row.key]"
                      @update:model-value="
                        (val: number) => (state.form[row.key] = val)
                      "
                    />
                  </YTableTd>

                  <YTableTd
                    class="control-valve-page__td control-valve-page__unit-cell"
                  >
                    <div class="control-valve-page__unit-wrapper">
                      <YDropdown
                        class="control-valve-page__dropdown"
                        :data-testid="`ControlValvePage-Unit-${row.key}`"
                        :default-option="state.units[row.key]"
                        :options="row.unitOptions"
                        @change="(val: string) => onUnitChange(row.key, val)"
                      />
                    </div>
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
          </div>

          <div class="control-valve-page__buttons">
            <YButton
              class="control-valve-page__button"
              data-testid="ControlValvePage-Save"
              size="small"
              :disabled="isSavedState"
              @click="save"
            >
              Сохранить
            </YButton>
          </div>
        </div>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import {
  TableNew as YTableNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableRowNew as YTableRowNew,
  TableTh as YTableTh,
  TableTd as YTableTd,
  InputNumber as YInputNumber,
  Dropdown as YDropdown,
  Button as YButton
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import { showMessage } from '@/utils';

defineOptions({
  name: 'ControlValvePage'
});

type TFormKey =
  | 'valveStemCavityDiameter'
  | 'pistonCavityDiameter'
  | 'valveStemDiameter'
  | 'passageHoleDiameter'
  | 'defaultStemCavityPressure';

interface IForm {
  valveStemCavityDiameter: number;
  pistonCavityDiameter: number;
  valveStemDiameter: number;
  passageHoleDiameter: number;
  defaultStemCavityPressure: number;
}

interface IRow {
  key: TFormKey;
  label: string;
  unitOptions: string[];
}

const LENGTH_UNITS = ['мм', 'см', 'м'];
const PRESSURE_UNITS = ['бар', 'Па', 'кПа', 'МПа', 'атм'];

const DEFAULT_FORM: IForm = {
  valveStemCavityDiameter: 100,
  pistonCavityDiameter: 100,
  valveStemDiameter: 100,
  passageHoleDiameter: 10,
  defaultStemCavityPressure: 3
};

const DEFAULT_UNITS: Record<TFormKey, string> = {
  valveStemCavityDiameter: 'мм',
  pistonCavityDiameter: 'мм',
  valveStemDiameter: 'мм',
  passageHoleDiameter: 'мм',
  defaultStemCavityPressure: 'бар'
};

const rows: IRow[] = [
  {
    key: 'valveStemCavityDiameter',
    label: 'Диаметр штоковой полости клапана',
    unitOptions: LENGTH_UNITS
  },
  {
    key: 'pistonCavityDiameter',
    label: 'Диаметр поршневой полости',
    unitOptions: LENGTH_UNITS
  },
  {
    key: 'valveStemDiameter',
    label: 'Диаметр штока регулировочного клапана',
    unitOptions: LENGTH_UNITS
  },
  {
    key: 'passageHoleDiameter',
    label: 'Диаметр пропускного отверстия',
    unitOptions: LENGTH_UNITS
  },
  {
    key: 'defaultStemCavityPressure',
    label: 'Давление в штоковой полости по умолчанию',
    unitOptions: PRESSURE_UNITS
  }
];

const STORAGE_KEY = 'control-valve-state';

const loadState = (): { form: IForm; units: Record<TFormKey, string> } => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        form: { ...DEFAULT_FORM, ...parsed.form },
        units: { ...DEFAULT_UNITS, ...parsed.units }
      };
    }
  } catch {
    // ignore
  }
  return { form: { ...DEFAULT_FORM }, units: { ...DEFAULT_UNITS } };
};

const saved = loadState();

const state = reactive<{
  form: IForm;
  units: Record<TFormKey, string>;
  savedSnapshot: string;
}>({
  form: saved.form,
  units: saved.units,
  savedSnapshot: ''
});

state.savedSnapshot = getSnapshot();

function getSnapshot(): string {
  return JSON.stringify({ form: state.form, units: state.units });
}

const isSavedState = computed<boolean>(
  () => getSnapshot() === state.savedSnapshot
);

const onUnitChange = (key: TFormKey, value: string): void => {
  state.units[key] = value;
};

const save = (): void => {
  state.savedSnapshot = getSnapshot();
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ form: state.form, units: state.units })
  );
  showMessage('', 'Параметры регулировочного клапана сохранены', 's');
};
</script>

<style scoped>
.control-valve-page__content {
  position: relative;
  display: flex;
  gap: 20px;
}

.control-valve-page__column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
  max-width: 900px;
}

.control-valve-page__list-wrapper {
  padding: 15px 3px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  border-radius: 5px;
  background-color: var(--white);
}

.control-valve-page__table {
  height: auto;
}

.control-valve-page__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.control-valve-page__cell-name {
  width: 300px;
}

.control-valve-page__cell-value {
  width: 100px;
}

.control-valve-page__cell-unit {
  width: 100px;
}

.control-valve-page__row {
  cursor: default;
}

.control-valve-page__td {
  hyphens: auto;
  vertical-align: middle;
}

.control-valve-page__value-cell {
  text-align: center;
}

.control-valve-page__unit-cell {
  text-align: center;
}

.control-valve-page__unit-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}

.control-valve-page__input {
  --background: #eef4ff;
  width: 100%;
  min-width: 100px;
  max-width: 160px;
}

.control-valve-page__dropdown {
  --width: 100px;
  --background: #f8f9fd;
}

/* ══════════════════════════ BUTTONS ════════════════════════════════════════ */
.control-valve-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.control-valve-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}
</style>
