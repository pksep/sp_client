<template>
  <YFilterTag
    title="Статус: "
    disallow-null
    :multiply="false"
    :options="state.options"
    @change="handleChange"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { StatusProductionTaskEnum } from '@pksep/zod-shared';

const state = reactive({
  options: [
    {
      value: StatusProductionTaskEnum.active,
      label: 'Действущий',
      type: 'green'
    },

    {
      value: StatusProductionTaskEnum.archive,
      label: 'В архиве',
      type: 'pink'
    }
  ]
});

const emits = defineEmits<{
  (e: 'change', value: StatusProductionTaskEnum): void;
}>();

const handleChange = (newValue: StatusProductionTaskEnum[]) => {
  emits('change', newValue[0]);
};
</script>

<style scoped>
:deep(.filter-yui-kit__select-wrapper) {
  z-index: 5 !important;
}
</style>
