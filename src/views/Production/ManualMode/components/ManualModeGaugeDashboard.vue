<template>
  <SensorDashboard v-model:layout="localLayout" />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import SensorDashboard from '@/components/SensorDashboard/SensorDashboard.vue';
import type { LayoutItem } from '@/components/SensorDashboard/SensorDashboard.vue';

const props = defineProps<{
  layout: LayoutItem[];
}>();

const emit = defineEmits<{
  (e: 'update:layout', value: LayoutItem[]): void;
}>();

const localLayout = computed({
  get: () => props.layout,
  set: val => emit('update:layout', val)
});
</script>
