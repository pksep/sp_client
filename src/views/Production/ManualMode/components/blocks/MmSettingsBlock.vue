<template>
  <div class="mm-grid mm-grid--2" data-testid="MmSettingsBlock">
    <div class="mm-cell mm-cell--subheader mm-cell--divided">
      Значение максимального давления
    </div>
    <div class="mm-cell mm-cell--subheader">
      Значение максимального усилия в тоннах
    </div>
    <div class="mm-cell mm-cell--editable mm-cell--divided">
      <component
        :is="readonly ? 'span' : 'button'"
        class="mm-pressure-link"
        :class="{ 'mm-pressure-link--static': readonly }"
        :type="readonly ? undefined : 'button'"
        @click="!readonly && emit('edit', 'pressure')"
      >
        {{ state.maxPressure }} бар
      </component>
    </div>
    <div class="mm-cell mm-cell--editable">
      <component
        :is="readonly ? 'span' : 'button'"
        class="mm-pressure-link"
        :class="{ 'mm-pressure-link--static': readonly }"
        :type="readonly ? undefined : 'button'"
        @click="!readonly && emit('edit', 'force')"
      >
        {{ state.maxForce }} т
      </component>
    </div>

    <div class="mm-cell mm-cell--subheader mm-cell--divided">
      Выставление погрешности в процентах
    </div>
    <div class="mm-cell mm-cell--subheader">Значение погрешности</div>
    <div class="mm-cell mm-cell--editable mm-cell--divided">
      <component
        :is="readonly ? 'span' : 'button'"
        class="mm-pressure-link"
        :class="{ 'mm-pressure-link--static': readonly }"
        :type="readonly ? undefined : 'button'"
        @click="!readonly && emit('edit', 'tolerance')"
      >
        {{ state.toleranceValue }} %
      </component>
    </div>
    <div class="mm-cell mm-cell--editable">
      <component
        :is="readonly ? 'span' : 'button'"
        class="mm-pressure-link"
        :class="{ 'mm-pressure-link--static': readonly }"
        :type="readonly ? undefined : 'button'"
        @click="!readonly && emit('edit', 'toleranceValue')"
      >
        {{ state.toleranceValue }} %
      </component>
    </div>

    <div class="mm-cell mm-cell--subheader mm-cell--divided">
      Верхний предел макс. давления
    </div>
    <div class="mm-cell mm-cell--subheader">Верхний предел макс. усилия</div>
    <div class="mm-cell mm-cell--editable mm-cell--divided">
      <component
        :is="readonly ? 'span' : 'button'"
        class="mm-pressure-link"
        :class="{ 'mm-pressure-link--static': readonly }"
        :type="readonly ? undefined : 'button'"
        @click="!readonly && emit('edit', 'upperPressure')"
      >
        {{ state.upperLimitPressure }} бар
      </component>
    </div>
    <div class="mm-cell mm-cell--editable">
      <component
        :is="readonly ? 'span' : 'button'"
        class="mm-pressure-link"
        :class="{ 'mm-pressure-link--static': readonly }"
        :type="readonly ? undefined : 'button'"
        @click="!readonly && emit('edit', 'upperForce')"
      >
        {{ state.upperLimitForce }} т
      </component>
    </div>

    <div class="mm-cell mm-cell--subheader mm-cell--divided">
      Нижний предел макс. давления
    </div>
    <div class="mm-cell mm-cell--subheader">Нижний предел макс. усилия</div>
    <div class="mm-cell mm-cell--editable mm-cell--divided">
      <component
        :is="readonly ? 'span' : 'button'"
        class="mm-pressure-link"
        :class="{ 'mm-pressure-link--static': readonly }"
        :type="readonly ? undefined : 'button'"
        @click="!readonly && emit('edit', 'lowerPressure')"
      >
        {{ state.lowerLimitPressure }} бар
      </component>
    </div>
    <div class="mm-cell mm-cell--editable">
      <component
        :is="readonly ? 'span' : 'button'"
        class="mm-pressure-link"
        :class="{ 'mm-pressure-link--static': readonly }"
        :type="readonly ? undefined : 'button'"
        @click="!readonly && emit('edit', 'lowerForce')"
      >
        {{ state.lowerLimitForce }} т
      </component>
    </div>
  </div>
</template>

<script setup lang="ts">
export type MmSettingsEditTarget =
  | 'pressure'
  | 'force'
  | 'tolerance'
  | 'toleranceValue'
  | 'upperPressure'
  | 'upperForce'
  | 'lowerPressure'
  | 'lowerForce';

export interface MmSettingsBlockState {
  maxPressure: number;
  maxForce: number;
  toleranceValue: number;
  upperLimitPressure: number;
  upperLimitForce: number;
  lowerLimitPressure: number;
  lowerLimitForce: number;
}

withDefaults(
  defineProps<{
    state: MmSettingsBlockState;
    readonly?: boolean;
  }>(),
  { readonly: false }
);

const emit = defineEmits<{
  (e: 'edit', target: MmSettingsEditTarget): void;
}>();
</script>

<style src="./mm-blocks.css"></style>

<style scoped>
.mm-pressure-link--static {
  cursor: default;
  text-decoration: none;
}
</style>
