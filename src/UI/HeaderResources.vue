<template>
  <span v-if="sample" class="terminal-resources" data-testid="Header-Resources"
    title="Загрузка процессора и занятая память терминала">
    <span :class="{ 'terminal-resources__alert': sample.cpu !== null && sample.cpu > 80 }">
      ЦП <span class="terminal-resources__reading terminal-resources__cpu" data-reserve="100%"><span>{{ sample.cpu ?? '…' }}%</span></span>
    </span>
    <span class="terminal-resources__separator" aria-hidden="true">|</span>
    <span :class="{ 'terminal-resources__alert': lowMemory }">
      ОЗУ <span class="terminal-resources__reading" :data-reserve="`${gib(sample.totalMiB)}/${gib(sample.totalMiB)} ГиБ`"><span>{{ gib(sample.usedMiB) }}/{{ gib(sample.totalMiB) }} ГиБ</span></span>
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef } from 'vue';
import { readTerminalResources, type TerminalResources } from '@/utils/desktop';

const sample = shallowRef<TerminalResources | null>(null);
const number = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const lowMemory = computed((): boolean => {
  const current = sample.value;
  if (!current || current.totalMiB <= 0) return false;

  return (current.totalMiB - current.usedMiB) / current.totalMiB < 0.2;
});

let clock: number | undefined;
let reading = false;
let mounted = false;

function gib(mib: number): string {
  return number.format(mib / 1024);
}

async function update(): Promise<void> {
  if (reading) return;
  reading = true;
  try {
    const result = await readTerminalResources();
    if (mounted) sample.value = result;
  } catch {
    if (mounted) sample.value = null;
  } finally {
    reading = false;
  }
}

function syncVisibility(): void {
  window.clearInterval(clock);
  if (document.hidden) return;

  void update();
  clock = window.setInterval(update, 2000);
}

onMounted((): void => {
  mounted = true;
  document.addEventListener('visibilitychange', syncVisibility);
  syncVisibility();
});

onUnmounted((): void => {
  mounted = false;
  window.clearInterval(clock);
  document.removeEventListener('visibilitychange', syncVisibility);
});
</script>

<style scoped>
.terminal-resources {
  display: flex;
  align-items: center;
  justify-content: center;
  column-gap: 0.5em;
  max-inline-size: 100%;
  max-height: 100%;
  overflow: hidden;
  font-size: 12px;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}
.terminal-resources > span {
  white-space: nowrap;
}

.terminal-resources__alert {
  color: var(--text-error, #b42318);
}

.terminal-resources__reading {
  display: inline-grid;
  text-align: start;
}

.terminal-resources__reading::before,
.terminal-resources__reading > span {
  grid-area: 1 / 1;
}

.terminal-resources__reading::before {
  content: attr(data-reserve);
  visibility: hidden;
}

.terminal-resources__cpu {
  text-align: end;
}

.terminal-resources__separator {
  color: var(--text-secondary, #667085);
}
</style>
