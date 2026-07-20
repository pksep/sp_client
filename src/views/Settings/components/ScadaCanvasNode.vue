<template>
  <article
    class="scada-node"
    :aria-label="data.title"
    :class="[`scada-node--${data.kind}`, { 'scada-node--selected': selected }]"
  >
    <div class="scada-node__eyebrow">{{ data.eyebrow }}</div>
    <strong class="scada-node__title">{{ data.title }}</strong>
    <span v-if="data.subtitle" class="scada-node__subtitle">
      {{ data.subtitle }}
    </span>

    <template v-if="data.kind === 'equipment'">
      <Handle
        v-for="(port, index) in inputPorts"
        :id="port.key"
        :key="`in-${port.key}`"
        class="scada-node__handle"
        type="target"
        :position="Position.Left"
        :style="{ top: `${portTop(index, inputPorts.length)}%` }"
      />
      <Handle
        v-for="(port, index) in outputPorts"
        :id="port.key"
        :key="`out-${port.key}`"
        class="scada-node__handle"
        type="source"
        :position="Position.Right"
        :style="{ top: `${portTop(index, outputPorts.length)}%` }"
      />
    </template>
    <template v-else>
      <Handle type="target" :position="Position.Left" />
      <Handle type="source" :position="Position.Right" />
    </template>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Handle, Position } from '@vue-flow/core';
import type { EquipmentPort } from '@/api/scada-core';

const props = defineProps<{
  data: {
    kind: 'equipment' | 'sequence' | 'parallel' | 'runCycle' | 'wait';
    eyebrow: string;
    title: string;
    subtitle?: string;
    ports?: EquipmentPort[];
  };
  selected?: boolean;
}>();

const inputPorts = computed(() =>
  (props.data.ports ?? []).filter(port =>
    ['input', 'bidirectional'].includes(port.direction)
  )
);
const outputPorts = computed(() =>
  (props.data.ports ?? []).filter(port =>
    ['output', 'bidirectional'].includes(port.direction)
  )
);
const portTop = (index: number, length: number) =>
  Math.round(((index + 1) / (length + 1)) * 100);
</script>

<style scoped>
.scada-node {
  position: relative;
  display: grid;
  gap: 5px;
  inline-size: 190px;
  min-block-size: 74px;
  padding: 14px 16px;
  border: 1px solid #d9e0ec;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 24px rgb(27 42 74 / 8%);
  color: #17233c;
}
.scada-node--selected {
  border-color: #4d7cfe;
  box-shadow: 0 0 0 3px rgb(77 124 254 / 14%);
}
.scada-node--equipment {
  border-inline-start: 4px solid #4d7cfe;
}
.scada-node--parallel {
  border-inline-start: 4px solid #8b5cf6;
}
.scada-node--wait {
  border-inline-start: 4px solid #f59e0b;
}
.scada-node__eyebrow {
  color: #74819a;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.scada-node__title {
  overflow: hidden;
  font-size: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.scada-node__subtitle {
  color: #74819a;
  font-size: 12px;
}
.scada-node__handle {
  inline-size: 11px;
  block-size: 11px;
  border: 2px solid #fff;
  background: #4d7cfe;
}
</style>
