<template>
  <div class="timeout-alarm nodrag nopan" @click.stop @mousedown.stop>
    <Handle id="timeout-input" type="target" :position="Position.Top" />
    <strong>Авария</strong>
    <div class="timeout-alarm__actions">
      <button class="link" type="button" @click="replace('add-node')">
        Заменить действие
      </button>
      <button class="link" type="button" @click="replace('add-delay')">
        Задержка
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core';

const props = defineProps<{ data: { nodeId: string } }>();

function replace(type: 'add-node' | 'add-delay'): void {
  window.dispatchEvent(
    new CustomEvent('cycle-node-event', {
      detail: { type, nodeId: props.data.nodeId }
    })
  );
}
</script>

<style scoped>
.timeout-alarm {
  width: 270px;
  padding: 14px;
  border: 2px solid var(--error-color, #c24141);
  border-radius: 10px;
  background: var(--white, white);
  color: var(--error-color, #c24141);
  box-shadow: 0 2px 8px rgb(0 0 0 / 8%);
}

.timeout-alarm__actions {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
}

.timeout-alarm button {
  padding: 0;
  background: transparent;
  border: none;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
</style>
