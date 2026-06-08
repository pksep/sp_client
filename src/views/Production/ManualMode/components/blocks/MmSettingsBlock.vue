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
  </div>
</template>

<script setup lang="ts">
export type MmSettingsEditTarget = 'pressure' | 'force';

export interface MmSettingsBlockState {
  maxPressure: number;
  maxForce: number;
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
