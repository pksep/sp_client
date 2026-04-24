<template>
  <div class="mm-grid mm-grid--2" data-testid="MmAirBlock">
    <div class="mm-cell mm-cell--big span2">
      <div class="mm-big-title">Значение давления в сети</div>
      <div class="mm-big-value">{{ formatValue(state.networkPressure) }}</div>
    </div>
    <div class="mm-cell mm-cell--subheader span2">
      Давление воздуха в рег.клапане
    </div>
    <div class="mm-cell mm-cell--table-header mm-cell--divided">
      факт. давление в поршн.полости
    </div>
    <div class="mm-cell mm-cell--table-header">
      факт. давление в штоковой полости
    </div>
    <div class="mm-cell mm-cell--table-value mm-cell--divided">
      {{ formatValue(state.pistonPressure) }} бар
    </div>
    <div class="mm-cell mm-cell--table-value">
      {{ formatValue(state.rodPressure) }} бар
    </div>
    <div class="mm-cell mm-cell--table-header mm-cell--divided">
      расчетное значение
    </div>
    <div class="mm-cell mm-cell--table-header">установленное значение</div>
    <div class="mm-cell mm-cell--table-value mm-cell--divided">
      {{ formatValue(state.calculatedPressure) }} бар
    </div>
    <div class="mm-cell mm-cell--table-value">
      {{ formatValue(state.setPressure) }} бар
    </div>
    <div v-if="!readonly" class="mm-cell mm-cell--link span2">
      <YButton size="small" type="ghost">
        Меню быстрой настройки работы возд.кл.
      </YButton>
    </div>
  </div>
</template>

<script setup lang="ts">
export interface MmAirBlockState {
  networkPressure: number | null;
  pistonPressure: number | null;
  rodPressure: number | null;
  calculatedPressure: number | null;
  setPressure: number | null;
}

withDefaults(
  defineProps<{
    state: MmAirBlockState;
    readonly?: boolean;
  }>(),
  { readonly: false }
);

const formatValue = (value: number | null | undefined): string =>
  value === null || value === undefined || !Number.isFinite(value)
    ? '—'
    : String(value);
</script>

<style src="./mm-blocks.css"></style>
