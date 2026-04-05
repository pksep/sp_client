<template>
  <div class="mm-left">
    <Accordion
      class="mm-panel"
      title="Режим поддержки давления"
      :open="true"
      :type="AccordionTypeEnum.white"
      @unmount-toggle="() => {}"
    >
      <div class="mm-panel__rows">
        <div class="mm-row">
          <span class="mm-row__lbl">Макс. давление, усилие</span>
          <YInputNumber
            v-model="localState.maxPressureSupport"
            class="mm-inp"
            :min="0"
          />
        </div>
        <div class="mm-row">
          <span class="mm-row__lbl">Мин. давление, усилие</span>
          <YInputNumber
            v-model="localState.minPressureSupport"
            class="mm-inp"
            :min="0"
          />
        </div>
      </div>
      <div class="mm-panel__foot">
        <span class="mm-row__lbl" style="font-weight: 600">Включить</span>
        <YToggle
          class="mm-panel__toggle"
          :model-value="localState.isSupportEnabled"
          @update:model-value="v => (localState.isSupportEnabled = v)"
        />
      </div>
    </Accordion>

    <Accordion
      class="mm-panel"
      title="Настройки максимального давления"
      :open="true"
      :type="AccordionTypeEnum.white"
      @unmount-toggle="() => {}"
    >
      <div class="mm-panel__rows">
        <div class="mm-row">
          <span class="mm-row__lbl">Максимальное давление</span>
          <YInputNumber
            v-model="localState.maxPressure"
            class="mm-inp"
            :min="0"
          />
        </div>
        <div class="mm-row">
          <span class="mm-row__lbl">Макс. усилие в тоннах</span>
          <YInputNumber v-model="localState.maxForce" class="mm-inp" :min="0" />
        </div>
      </div>
    </Accordion>

    <Accordion
      class="mm-panel"
      title="Выставление погрешности"
      :open="true"
      :type="AccordionTypeEnum.white"
      @unmount-toggle="() => {}"
    >
      <div class="mm-panel__rows">
        <div class="mm-row">
          <span class="mm-row__lbl">Значение погрешности</span>
          <YInputNumber
            v-model="localState.toleranceValue"
            class="mm-inp"
            :min="0"
          />
        </div>
        <div class="mm-row">
          <span class="mm-row__lbl">Верхний предел макс. давления</span>
          <YInputNumber
            v-model="localState.upperLimit"
            class="mm-inp"
            :min="0"
          />
        </div>
        <div class="mm-row">
          <span class="mm-row__lbl">Нижний предел макс. давления</span>
          <YInputNumber
            v-model="localState.lowerLimit"
            class="mm-inp"
            :min="0"
          />
        </div>
      </div>
    </Accordion>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';

// Accept the state prop and emit its updates uniformly
const props = defineProps<{
  state: {
    maxPressureSupport: number;
    minPressureSupport: number;
    maxPressure: number;
    maxForce: number;
    toleranceValue: number;
    upperLimit: number;
    lowerLimit: number;
    isSupportEnabled: boolean;
  };
}>();

const emit = defineEmits<{
  (e: 'update:state', value: typeof props.state): void;
}>();

// Simple computed with getter and setter to proxy changes back up to the parent
const localState = computed({
  get: () => props.state,
  set: val => emit('update:state', val)
});
</script>

<style scoped>
/* ══════════════════════════ LEFT PANEL 40% ══════════════════════════════════ */
.mm-left {
  width: 40%;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

@media (max-width: 1050px) {
  .mm-left {
    width: 100%;
  }
}

.mm-panel {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  border-radius: 8px;
}

.mm-panel__rows {
  padding: 2px 10px;
}

.mm-panel__foot {
  display: flex;
  justify-content: flex-end;
  padding: 2px 10px 6px;
}

/* ── Field rows ── */
.mm-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 2px 0;
  border-bottom: 1px solid #f1f5f9;
}
.mm-row:last-child {
  border-bottom: none;
}

.mm-row__lbl {
  font-size: 13px;
  color: var(--text-color, #1e293b);
  flex: 1;
  line-height: 1.25;
}

/* Inputs */
.mm-inp {
  width: 100px; /* Base width un-squashed */
  flex-shrink: 0;
}

/* Fix disabled state targeting */
.mm-inp--dim {
  opacity: 0.6;
  pointer-events: none;
}
.mm-inp--dim :deep(.input-yui-kit__input) {
  background: #f1f5f9 !important;
  border-color: #e2e8f0 !important;
  color: #94a3b8 !important;
}

.mm-panel__toggle {
  transform: scale(1.4);
  transform-origin: right center;
}
.mm-panel__toggle[class*='toggle-yui-kit__track--active'] {
  background: #22c55e !important;
}
</style>
