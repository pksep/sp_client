<template>
  <div
    class="table-progress-cell__percent-wrapper"
    :data-testid="`${dataTestid}-Status-wrapper-Percent`"
  >
    <YCircularProgress
      class="table-progress-cell__progress"
      :data-testid="`${dataTestid}--Status-wrapper-Percent-Progress`"
      :percent="percent"
    />

    {{ percent }}%
  </div>
</template>

<script setup lang="ts">
import { ITableProgressCellProps } from '@/UI/Table/interface';

defineOptions({
  name: 'TableProgressCell'
});

withDefaults(defineProps<ITableProgressCellProps>(), {
  dataTestid: 'TableProgressCell'
});
</script>

<style scoped>
.table-progress-cell__percent-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 7.5ch;
  gap: 5px;
}
</style>
