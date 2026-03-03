<template>
  <BasePage class="uthet-work-time">
    <template #title>{{ $tt('views.settings.uthetWorkTime') }}</template>

    <template #default>
      <div class="uthet-work-time__content">
        <div class="uthet-work-time__column">
          <YCalendar class="uthet-work-time__calendar" is-range :range />

          <UthetWorkTimeTable class="uthet-work-time__table" />
        </div>
      </div>

      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { reactive } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import useCalendar from '@/extensions/use-calendar';
import UthetWorkTimeTable from '@/components/UthetWorkTime/UthetWorkTimeTable.vue';
import type { IRangeForDatePicker } from '@pksep/yui';

const defaultRange: IRangeForDatePicker = {
  start: new Date(2021, 0, 1),
  end: new Date()
};

const { range } = useCalendar({
  defaultRange: defaultRange
});

const state = reactive<{
  loader: boolean;
}>({
  loader: false
});
</script>

<style scoped>
.uthet-work-time {
  --base-page-font-size: 16px;
}
.uthet-work-time__content {
  display: flex;
}

.uthet-work-time__column {
  max-width: 770px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.uthet-work-time__calendar :deep(.button-yui-kit) {
  padding: 0;
  min-height: auto;
}
</style>
