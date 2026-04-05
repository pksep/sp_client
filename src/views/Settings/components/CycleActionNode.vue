<template>
  <div
    class="cycle-action-node"
    :class="{ 'cycle-action-node--fixed': data.isFixed }"
  >
    <Handle type="target" :position="Position.Left" />

    <!-- Хедер ноды -->
    <div class="cycle-action-node__header">
      <YBadges
        v-if="data.sensorTypeCode"
        class="cycle-action-node__badge"
        type="contrast-blue"
        disabled
        readonly
        :text="data.sensorTypeCode"
      />
      <div class="cycle-action-node__title">{{ data.title }}</div>

      <!-- Контекстное меню (только для промежуточных нод) -->
      <div
        v-if="!data.isFixed"
        class="cycle-action-node__menu"
        @click.stop="toggleMenu"
      >
        ⋮
        <div v-if="menuOpen" class="cycle-action-node__dropdown">
          <div
            class="cycle-action-node__dropdown-item cycle-action-node__dropdown-item--danger"
            @click.stop="emitNodeEvent('delete-node')"
          >
            Удалить
          </div>
        </div>
      </div>
    </div>

    <!-- Описание -->
    <div class="cycle-action-node__description">{{ data.description }}</div>

    <!-- Значение параметра -->
    <div class="cycle-action-node__value-row">
      <input
        class="cycle-action-node__input"
        min="0"
        type="number"
        :value="data.value ?? 100"
        @click.stop
        @input="emitValueUpdate($event)"
        @mousedown.stop
      />
    </div>

    <Handle type="source" :position="Position.Right" />

    <!-- Кнопка + (для добавления следующего действия) -->
    <button
      v-if="!data.isLast"
      class="cycle-action-node__add-btn"
      @click.stop="emitNodeEvent('add-node')"
      @mousedown.stop
    >
      +
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Handle, Position } from '@vue-flow/core';

const props = defineProps<{
  data: {
    nodeId: string;
    title: string;
    description: string;
    sensorTypeCode?: string;
    value?: number;
    isFixed?: boolean;
    isLast?: boolean;
  };
}>();

const menuOpen = ref(false);

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value;
};

const emitNodeEvent = (type: string) => {
  menuOpen.value = false;
  window.dispatchEvent(
    new CustomEvent('cycle-node-event', {
      detail: { type, nodeId: props.data.nodeId }
    })
  );
};

const emitValueUpdate = (event: Event) => {
  const val = Number((event.target as HTMLInputElement).value);
  window.dispatchEvent(
    new CustomEvent('cycle-node-event', {
      detail: { type: 'update-value', nodeId: props.data.nodeId, value: val }
    })
  );
};
</script>

<style scoped>
.cycle-action-node {
  position: relative;
  min-width: 180px;
  max-width: 220px;
  padding: 12px;
  background: var(--white, #fff);
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  font-size: 13px;
  cursor: grab;
}

.cycle-action-node--fixed {
  border-color: var(--primary-color, #4d7cfe);
}

.cycle-action-node__header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.cycle-action-node__badge {
  flex-shrink: 0;
}

.cycle-action-node__title {
  font-weight: 700;
  font-size: 13px;
  color: var(--text-color, #181818);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cycle-action-node__menu {
  position: relative;
  cursor: pointer;
  font-size: 16px;
  font-weight: 700;
  color: #999;
  padding: 0 4px;
  user-select: none;
}

.cycle-action-node__dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 10;
  min-width: 140px;
  background: var(--white, #fff);
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  overflow: hidden;
}

.cycle-action-node__dropdown-item {
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 400;
  cursor: pointer;
  color: var(--text-color, #181818);
  transition: background 0.15s;
}

.cycle-action-node__dropdown-item:hover {
  background: var(--primary-hover-light-color, #f0f4ff);
}

.cycle-action-node__dropdown-item--danger {
  color: var(--error-color, #ff4d4f);
}

.cycle-action-node__dropdown-item--danger:hover {
  background: #fff0f0;
}

.cycle-action-node__description {
  font-size: 12px;
  color: #888;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cycle-action-node__value-row {
  display: flex;
  align-items: center;
}

.cycle-action-node__input {
  width: 70px;
  padding: 4px 8px;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 6px;
  font-size: 13px;
  text-align: center;
  background: var(--background-light-color, #f5f7fa);
  outline: none;
  color: var(--text-color, #181818);
}

.cycle-action-node__input:focus {
  border-color: var(--primary-color, #4d7cfe);
}

/* Кнопка + */
.cycle-action-node__add-btn {
  position: absolute;
  top: 50%;
  right: -28px;
  transform: translateY(-50%);
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1.5px solid var(--primary-color, #4d7cfe);
  background: var(--white, #fff);
  color: var(--primary-color, #4d7cfe);
  font-size: 16px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  z-index: 5;
}

.cycle-action-node__add-btn:hover {
  background: var(--primary-color, #4d7cfe);
  color: var(--white, #fff);
}
</style>
