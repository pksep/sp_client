<template>
  <img
    v-if="isNewYear"
    alt="santa-hat"
    data-testid="Header-SantaHat"
    src="@/assets/img/santa-hat.svg"
    :class="{
      'santa-hat': true,
      'santa-hat__small': props.isSmall
    }"
  />
</template>
<script setup lang="ts">
import { computed } from 'vue';
import useHoliday from './extensions/use-holiday';
import { HolidayTypesEnum } from './enums/enums';
import { ISantaHatProps } from './interface/interface';

const holiday = useHoliday();
const isNewYear = computed(() => holiday === HolidayTypesEnum.newYear);

const props = defineProps<ISantaHatProps>();
</script>
<style scoped>
img.santa-hat {
  width: 85px;
  position: absolute;
  left: -36px;
  top: -46px;
}

img.santa-hat__small {
  width: 34.5px;
  left: -15px;
  top: -17px;
}
</style>
