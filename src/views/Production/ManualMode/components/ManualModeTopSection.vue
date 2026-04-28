<template>
  <div class="mm-top">
    <div class="mm-top__col mm-col--support mm-surface">
      <div class="mm-cell mm-cell--subheader mm-cell--header-row span2">
        <span>Режим поддержания давления</span>
      </div>
      <div class="mm-cell mm-cell--switch span2">
        <OnOffSwitch
          :model-value="state.isSupportEnabled"
          @update:model-value="v => emit('update:isSupportEnabled', v)"
        />
      </div>

      <div class="mm-cell mm-cell--subheader">
        <YTooltip
          hint="Значение давления, при котором система подкачки выключается"
          position="top-center"
          type="white"
        >
          <span class="mm-subheader-label">Максимальное давление, усилие</span>
        </YTooltip>
      </div>
      <div class="mm-cell mm-cell--subheader">
        <YTooltip
          hint="Значение давления, при котором система подкачки включается"
          position="top-center"
          type="white"
        >
          <span class="mm-subheader-label">Минимальное давление, усилие</span>
        </YTooltip>
      </div>
      <div class="mm-cell mm-cell--editable">
        <button
          class="mm-pressure-link link"
          type="button"
          @click="startEdit('max')"
        >
          {{ state.maxPressureSupport }} бар
        </button>
      </div>
      <div class="mm-cell mm-cell--editable">
        <button
          class="mm-pressure-link link"
          type="button"
          @click="startEdit('min')"
        >
          {{ state.minPressureSupport }} бар
        </button>
      </div>
    </div>

    <div class="mm-top__col mm-col--air mm-surface">
      <div class="mm-cell mm-cell--header span2">Давление воздуха</div>
      <div class="mm-cell mm-cell--big span2">
        <div class="mm-big-title">Значение давления в сети</div>
        <div class="mm-big-value">{{ state.networkPressure ?? '—' }}</div>
      </div>
      <div class="mm-cell mm-cell--subheader span2">
        Давление воздуха в рег.клапане
      </div>
      <div class="mm-cell mm-cell--table-header">
        факт. давление в поршн.полости
      </div>
      <div class="mm-cell mm-cell--table-header mm-cell--table-header-last">
        факт. давление в штоковой полости
      </div>
      <div class="mm-cell mm-cell--table-value">
        {{ state.pistonPressure ?? '—' }} бар
      </div>
      <div class="mm-cell mm-cell--table-value mm-cell--table-value-last">
        {{ state.rodPressure ?? '—' }} бар
      </div>
      <div class="mm-cell mm-cell--table-header">расчетное значение</div>
      <div class="mm-cell mm-cell--table-header mm-cell--table-header-last">
        установленное значение
      </div>
      <div class="mm-cell mm-cell--table-value">
        {{ state.calculatedPressure ?? '—' }} бар
      </div>
      <div class="mm-cell mm-cell--table-value mm-cell--table-value-last">
        {{ state.setPressure ?? '—' }} бар
      </div>
      <div class="mm-cell mm-cell--link span2">
        <YButton size="small" type="ghost"
          >Меню быстрой настройки работы возд.кл.</YButton
        >
      </div>
    </div>
  </div>

  <YDialog
    v-if="editModal.show"
    class="operations-modal"
    width="420px"
    :open="editModal.open"
    @close="cancelEdit"
  >
    <div class="operations-modal__content">
      <h3 class="operations-modal__title">Редактирование параметра</h3>

      <div class="operations-modal__field">
        <div class="operations-modal__label">
          {{
            editModal.target === 'max'
              ? 'Максимальное давление, усилие'
              : 'Минимальное давление, усилие'
          }}
        </div>
        <YInputNumber
          v-model="editModal.value"
          class="minor table-input operations-modal__value-input"
          size="small"
          :min="0"
        />
      </div>

      <div class="operations-modal__buttons">
        <YButton type="outline" @click="cancelEdit">Отменить</YButton>
        <YButton @click="confirmEdit">Сохранить</YButton>
      </div>
    </div>
  </YDialog>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import {
  Button as YButton,
  Dialog as YDialog,
  InputNumber as YInputNumber,
  Tooltip as YTooltip
} from '@pksep/yui';
import OnOffSwitch from '@/UI/OnOffSwitch/OnOffSwitch.vue';

const props = defineProps<{
  state: {
    networkPressure?: number | null;
    pistonPressure?: number | null;
    rodPressure?: number | null;
    calculatedPressure?: number | null;
    setPressure?: number | null;
    maxPressureSupport: number;
    minPressureSupport: number;
    isSupportEnabled: boolean;
  };
}>();

const emit = defineEmits<{
  (e: 'update:isSupportEnabled', v: boolean): void;
  (e: 'update:maxPressureSupport', v: number): void;
  (e: 'update:minPressureSupport', v: number): void;
}>();

const editModal = reactive({
  show: false,
  open: false,
  target: null as 'max' | 'min' | null,
  value: 0
});

const startEdit = (target: 'max' | 'min') => {
  editModal.target = target;
  editModal.value =
    target === 'max'
      ? props.state.maxPressureSupport
      : props.state.minPressureSupport;
  editModal.show = true;
  setTimeout(() => {
    editModal.open = true;
  }, 10);
};

const cancelEdit = () => {
  editModal.open = false;
  setTimeout(() => {
    editModal.show = false;
    editModal.target = null;
  }, 300);
};

const confirmEdit = () => {
  if (editModal.target === 'max')
    emit('update:maxPressureSupport', editModal.value);
  else emit('update:minPressureSupport', editModal.value);
  cancelEdit();
};
</script>

<style scoped>
.mm-top {
  display: grid;
  grid-template-columns: 300px 370px 1fr;
  gap: 8px;
}

.mm-top__col {
  display: grid;
  padding: 0;
  overflow: hidden;
  min-width: 0;
}

.mm-surface {
  border: 1px solid #cfd8e3;
  background: linear-gradient(180deg, #ffffff, #f8fafc);
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.06),
    0 8px 20px rgba(15, 23, 42, 0.05);
}

.mm-col--support {
  width: 300px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.mm-col--support > .mm-cell:not(.span2):nth-child(odd) {
  border-right: 1px solid #dbe4f0;
}

.mm-col--air {
  grid-template-columns: 1fr 1fr;
}

.mm-col--extra {
  grid-template-columns: 1fr;
}

.mm-cell {
  padding: 6px 8px;
  font-size: 12px;
  color: #1e293b;
  border-bottom: 1px solid #dbe4f0;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 1.35;
  background: #fff;
  min-width: 0;
}

.span2 {
  grid-column: 1 / -1;
}

.mm-cell--header {
  background: #ecf0f5;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
  justify-content: center;
  text-align: center;
}

.mm-cell--subheader {
  background: #ecf0f5;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
  justify-content: center;
  text-align: center;
}

.mm-cell--switch {
  padding: 0;
  border-bottom: none;
  min-height: 0;
  align-items: stretch;
}

.mm-cell--editable {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0;
}

.mm-pressure-link {
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  width: 100%;
  height: 100%;
  min-height: 100%;
  padding: 12px 4px;
  border: none;
  box-sizing: border-box;
  background: transparent;
  font-family: inherit;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--link-color, var(--primary-color, #2563eb)) !important;
  cursor: pointer;
  text-align: center;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.mm-col--support .mm-subheader-label {
  display: block;
  white-space: normal;
  overflow-wrap: anywhere;
}

.mm-col--support > .mm-cell.mm-cell--editable {
  padding-inline: 4px;
}

.mm-cell--big {
  flex-direction: column;
  gap: 4px;
  padding: 14px;
  min-height: 90px;
}

.mm-big-title {
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
}

.mm-big-value {
  font-size: 36px;
  font-weight: 700;
  color: var(--primary-color, #2563eb);
}

.mm-cell--table-header {
  background: #ecf0f5;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
  padding: 6px 10px;
  border-right: 1px solid #dbe4f0;
}

.mm-cell--table-value {
  color: var(--primary-color, #2563eb);
  font-size: 18px;
  font-weight: 700;
  padding: 12px 6px;
  border-right: 1px solid #dbe4f0;
}

.mm-cell--table-header-last,
.mm-cell--table-value-last {
  border-right: none;
}

.mm-cell--link {
  justify-content: center;
  padding: 5px 8px;
  border-bottom: none;
}

.mm-cell--extra-text {
  padding: 12px;
  font-size: 11px;
  color: #475569;
  line-height: 1.55;
  text-align: left;
  align-items: flex-start;
  justify-content: flex-start;
  border-bottom: none;
}

.operations-modal {
  width: 420px;
  max-width: calc(100vw - 32px);
  background: #fff;
}

.operations-modal__content {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.operations-modal__title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

.operations-modal__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.operations-modal__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

.operations-modal__value-input {
  width: 261px;
  max-width: 100%;
  height: 32px !important;
  margin-left: 0;
  font-size: 14px;
  --background: var(--background-light-color) !important;
}

.operations-modal__value-input :deep(.input-yui-kit__input) {
  font-size: 14px !important;
}

:deep(fieldset.input-yui-kit.small.operations-modal__value-input) {
  height: 32px !important;
}

:deep(
    fieldset.input-yui-kit.small.operations-modal__value-input
      input.input-yui-kit__input
  ) {
  padding: 6.5px !important;
  padding-right: 0 !important;
}

.operations-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 4px;
}

@media (max-width: 1180px) {
  .mm-top {
    grid-template-columns: 300px minmax(0, 1fr);
  }
}

@media (max-width: 860px) {
  .mm-top {
    grid-template-columns: 1fr;
  }

  .mm-col--support,
  .mm-col--air {
    width: auto;
  }
}
</style>
