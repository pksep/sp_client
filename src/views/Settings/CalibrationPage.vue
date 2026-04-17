<template>
  <BasePage class="calibration-page" data-testid="CalibrationPage">
    <template #title>Калибровка</template>

    <template #default>
      <div class="calibration-page__content">
        <div class="calibration-page__column">
          <section class="calibration-page__list-wrapper">
            <div class="calibration-page__section">
              <div class="calibration-page__section-title">
                Характеристики цилиндра
              </div>

              <YTableNew
                class="calibration-page__table calibration-page__table_top"
              >
                <template #head>
                  <YHeadTableRowNew class="calibration-page__head-row">
                    <YTableTh
                      class="calibration-page__th calibration-page__cell"
                    >
                      Усилие
                    </YTableTh>
                    <YTableTh
                      class="calibration-page__th calibration-page__cell"
                    >
                      Реальное усилие
                    </YTableTh>
                    <YTableTh
                      class="calibration-page__th calibration-page__cell"
                    >
                      Коэффициент
                    </YTableTh>
                    <YTableTh
                      class="calibration-page__th calibration-page__cell"
                    >
                      Расчетное значение
                    </YTableTh>
                  </YHeadTableRowNew>
                </template>

                <template #body>
                  <YTableRowNew class="calibration-page__row">
                    <YTableTd
                      class="calibration-page__td calibration-page__cell"
                    >
                      <YInputNumber
                        v-model="state.form.nominalForce"
                        class="calibration-page__input"
                        data-testid="CalibrationPage-NominalForce"
                        size="small"
                        :min="0"
                      />
                    </YTableTd>

                    <YTableTd
                      class="calibration-page__td calibration-page__cell"
                    >
                      <YInputNumber
                        v-model="state.form.actualForce"
                        class="calibration-page__input"
                        data-testid="CalibrationPage-ActualForce"
                        size="small"
                        :min="0"
                      />
                    </YTableTd>

                    <YTableTd
                      class="calibration-page__td calibration-page__cell calibration-page__td_center"
                    >
                      {{ formatValue(calibrationCoefficient) }}
                    </YTableTd>

                    <YTableTd
                      class="calibration-page__td calibration-page__cell calibration-page__td_center"
                    >
                      {{ formatValue(calibratedForce) }}
                    </YTableTd>
                  </YTableRowNew>
                </template>
              </YTableNew>
            </div>

            <div class="calibration-page__section">
              <div class="calibration-page__section-title">Калибровка</div>

              <YTableNew
                class="calibration-page__table calibration-page__table_bottom"
              >
                <template #head>
                  <YHeadTableRowNew class="calibration-page__head-row">
                    <YTableTh
                      class="calibration-page__th calibration-page__cell"
                    >
                      Название
                    </YTableTh>
                    <YTableTh
                      class="calibration-page__th calibration-page__cell"
                    >
                      Значение
                    </YTableTh>
                    <YTableTh
                      class="calibration-page__th calibration-page__cell"
                    >
                      ЕИ
                    </YTableTh>
                  </YHeadTableRowNew>
                </template>

                <template #body>
                  <YTableRowNew
                    v-for="row in calibrationRows"
                    :key="row.label"
                    class="calibration-page__row"
                  >
                    <YTableTd
                      class="calibration-page__td calibration-page__cell"
                    >
                      {{ row.label }}
                    </YTableTd>

                    <YTableTd
                      class="calibration-page__td calibration-page__cell"
                    >
                      <template v-if="row.type === 'input'">
                        <YInputNumber
                          class="calibration-page__input calibration-page__input_value"
                          size="small"
                          :data-testid="`CalibrationPage-${row.key}`"
                          :min="0"
                          :model-value="state.form[row.key]"
                          @update:model-value="
                            value =>
                              row.key === 'calculatedForce'
                                ? updateCalculatedForce(value)
                                : (state.form[row.key] = value)
                          "
                        />
                      </template>

                      <template v-else>
                        <YInputNumber
                          class="calibration-page__input calibration-page__input_value"
                          size="small"
                          disabled
                          :data-testid="`CalibrationPage-${row.label}`"
                          :min="0"
                          :model-value="row.value"
                        />
                      </template>
                    </YTableTd>

                    <YTableTd
                      class="calibration-page__td calibration-page__cell calibration-page__td_center"
                    >
                      {{ row.unit }}
                    </YTableTd>
                  </YTableRowNew>
                </template>
              </YTableNew>

              <div class="calibration-page__actions">
                <YButton
                  class="calibration-page__button"
                  data-testid="CalibrationPage-Save"
                  size="small"
                  @click="saveCalibration"
                >
                  Сохранить
                </YButton>
              </div>
            </div>
          </section>
        </div>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { showMessage } from '@/utils';

defineOptions({
  name: 'CalibrationPage'
});

type TCalibrationInputKey =
  | 'pistonDiameter'
  | 'rodDiameter'
  | 'pressureBar'
  | 'calculatedForce';

interface ICalibrationForm {
  nominalForce: number;
  actualForce: number;
  pistonDiameter: number;
  rodDiameter: number;
  pressureBar: number;
  calculatedForce: number;
}

interface ICalibrationRow {
  label: string;
  unit: string;
  type: 'input' | 'readonly';
  key?: TCalibrationInputKey;
  value?: number;
}

const DEFAULT_FORM: ICalibrationForm = {
  nominalForce: 0,
  actualForce: 0,
  pistonDiameter: 0,
  rodDiameter: 0,
  pressureBar: 0,
  calculatedForce: 0
};

const BAR_TO_TON_FORCE_PER_MM2 = 0.0000101972;

const state = reactive<{
  form: ICalibrationForm;
  savedSnapshot: string;
  isCalculatedForceEdited: boolean;
}>({
  form: { ...DEFAULT_FORM },
  savedSnapshot: JSON.stringify(DEFAULT_FORM),
  isCalculatedForceEdited: false
});

const roundValue = (value: number): number =>
  Number((Number.isFinite(value) ? value : 0).toFixed(3));

const formatValue = (value: number): string => {
  const normalized = roundValue(value);

  if (Number.isInteger(normalized)) {
    return String(normalized);
  }

  return normalized.toFixed(3).replace(/\.?0+$/, '');
};

const effectiveArea = computed<number>(() => {
  const pistonDiameter = Math.max(Number(state.form.pistonDiameter) || 0, 0);
  const rodDiameter = Math.min(
    Math.max(Number(state.form.rodDiameter) || 0, 0),
    pistonDiameter
  );

  return (Math.PI * (pistonDiameter ** 2 - rodDiameter ** 2)) / 4;
});

const autoCalculatedForce = computed<number>(() => {
  const pressureBar = Math.max(Number(state.form.pressureBar) || 0, 0);

  return roundValue(
    effectiveArea.value * pressureBar * BAR_TO_TON_FORCE_PER_MM2
  );
});

const calibrationCoefficient = computed<number>(() => {
  const nominalForce = Math.max(Number(state.form.nominalForce) || 0, 0);
  const actualForce = Math.max(Number(state.form.actualForce) || 0, 0);

  if (!nominalForce) {
    return 0;
  }

  return roundValue(actualForce / nominalForce);
});

watch(
  autoCalculatedForce,
  value => {
    if (!state.isCalculatedForceEdited) {
      state.form.calculatedForce = value;
    }
  },
  { immediate: true }
);

const calibratedForce = computed<number>(() =>
  roundValue(state.form.calculatedForce * calibrationCoefficient.value)
);

const calibrationRows = computed<ICalibrationRow[]>(() => [
  {
    label: 'Диаметр поршня',
    unit: 'мм',
    type: 'input',
    key: 'pistonDiameter'
  },
  {
    label: 'Диаметр штока',
    unit: 'мм',
    type: 'input',
    key: 'rodDiameter'
  },
  {
    label: 'Расчетное усилие',
    unit: 'тонны',
    type: 'input',
    key: 'calculatedForce'
  },
  {
    label: 'Давление P',
    unit: 'бар',
    type: 'input',
    key: 'pressureBar'
  }
]);

const saveCalibration = (): void => {
  state.savedSnapshot = JSON.stringify(state.form);
  showMessage(
    '',
    'Калибровка сохранена локально. Для постоянного хранения нужно подключить API.',
    's'
  );
};

const updateCalculatedForce = (value: number): void => {
  state.isCalculatedForceEdited = true;
  state.form.calculatedForce = Number(value) || 0;
};
</script>

<style scoped>
.calibration-page__content {
  position: relative;
  display: flex;
  gap: 20px;
}

.calibration-page__column {
  width: 100%;
  max-width: 760px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
}

.calibration-page__list-wrapper {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  border-radius: 5px;
  background-color: var(--white);
}

.calibration-page__section {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.calibration-page__section-title {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.2;
  color: #181818;
  margin-bottom: 12px;
}

.calibration-page__table {
  height: auto;
}

.calibration-page__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.calibration-page__row {
  background-color: var(--white);
  min-height: 66px;
}

.calibration-page__td {
  --td-vertical-padding: 12px;
}

.calibration-page__table_top .calibration-page__cell {
  width: auto;
}

.calibration-page__table_bottom .calibration-page__cell:first-child {
  width: 300px;
}

.calibration-page__table_bottom .calibration-page__cell:nth-child(2) {
  width: 100px;
}

.calibration-page__table_bottom .calibration-page__cell:nth-child(3) {
  width: 100px;
}

.calibration-page__td_center {
  text-align: center;
}

.calibration-page__input {
  --background: #f2f7ff;
  width: 100%;
}

.calibration-page__input_value {
  max-width: 100%;
}

.calibration-page__actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}

.calibration-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

@media (max-width: 900px) {
  .calibration-page__column {
    max-width: none;
  }
}
</style>
