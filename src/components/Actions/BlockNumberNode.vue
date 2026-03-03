<template>
  <div :class="{ 'vue-flow__node-default': true, 'is-used': data.used }">
    <div class="node-label">{{ data.label }}</div>

    <div class="block-number">{{ getLocalTime(data.createdAt) }}</div>
  </div>
</template>

<script setup>
import { getLocalTime } from '@/utils/date/date-to-locale';
defineProps(['data']);
</script>

<style scoped>
.is-used {
  opacity: 1 !important;
}

.vue-flow__node-default {
  opacity: 0.5;
  position: relative;
  padding: 4px;
  min-width: 50px;
  max-width: 100px;
}

.node-label {
  font-size: 7px !important;
  line-height: 1.1 !important;
  word-break: break-word;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;
}

.block-number {
  right: 2px;
  font-size: 6px !important;
  color: #666;
  opacity: 0.7;
}
</style>
