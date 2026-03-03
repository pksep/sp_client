<template>
  <div
    v-if="isNewYear"
    alt="new-year-lights"
    class="new-year-lights"
    data-testid="Header-New-Year-Lights"
  />
</template>
<script setup lang="ts">
import { computed } from 'vue';
import useHoliday from './extensions/use-holiday';
import { HolidayTypesEnum } from './enums/enums';

const holiday = useHoliday();
const isNewYear = computed(() => holiday === HolidayTypesEnum.newYear);
</script>
<style scoped>
.new-year-lights {
  width: 100%;
  height: 50px;
  position: absolute;
  top: 0;
  left: 0;
  background-image: url('@/assets/img/new-year-lights.svg');
  background-repeat: repeat-x;
}
</style>
