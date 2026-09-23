<template>
  <BasePage
    ref="pageRef"
    class="observer-mode"
    data-testid="ObserverMode"
    :class="{ 'observer-mode--fullscreen': isFullscreen }"
  >
    <template #title>Режим наблюдателя</template>

    <template #default>
      <div class="observer-mode__body">
        <!-- LEFT 40%: cycle panel or placeholder -->
        <div class="observer-mode__left">
          <div class="observer-mode__header-row">
            <div class="observer-mode__badge">
              <unicon
                fill="currentColor"
                height="16"
                name="align-center-v"
                width="16"
              />
              <span>Только наблюдение</span>
            </div>

            <YButton
              class="observer-mode__fullscreen-btn"
              data-testid="ObserverMode-Fullscreen"
              size="small"
              @click="toggleFullscreen"
            >
              <template #left-icon>
                <svg
                  v-if="!isFullscreen"
                  height="14"
                  viewBox="0 0 16 16"
                  width="14"
                >
                  <path
                    d="M2 2h5v2H4v3H2V2zm12 0v5h-2V4H9V2h5zM2 14v-5h2v3h3v2H2zm12 0H9v-2h3V9h2v5z"
                    fill="currentColor"
                  />
                </svg>
                <svg v-else height="14" viewBox="0 0 16 16" width="14">
                  <path
                    d="M6 2h2v5H2V5h4V2zm6 0v3h3v2H9V2h3zM6 14v-3H2V9h6v5H6zm6 0v-2h3V9h-6v5h3z"
                    fill="currentColor"
                  />
                </svg>
              </template>
              {{ isFullscreen ? 'Выйти из полноэкранного' : 'На весь экран' }}
            </YButton>
          </div>

          <!-- Ручной режим, оператор «В Сети» — показываем параметры -->
          <ObserverModeManualPanel
            v-if="showManual"
            :snapshot="manualSnapshot!"
          />

          <!-- Автоматический режим, цикл выбран -->
          <ObserverModeCyclePanel
            v-else-if="cycleStore.selectedCycle"
            :action-statuses="cycleStore.actionStatuses"
            :action-timers="cycleStore.actionTimers"
            :current-action-index="cycleStore.currentActionIndex"
            :cycle="cycleStore.selectedCycle"
            :cycle-status="cycleStore.cycleStatus"
            :result-statuses="cycleStore.resultStatuses"
            :result-timers="cycleStore.resultTimers"
            :total-elapsed="cycleStore.totalElapsed"
          />

          <!-- Ручной режим есть, но «В Сети» выключен -->
          <div
            v-else-if="manualSnapshot"
            class="observer-mode__placeholder"
            data-testid="ObserverMode-Placeholder-Offline"
          >
            <span class="observer-mode__placeholder-title">
              Оператор не в сети
            </span>
            <span class="observer-mode__placeholder-hint">
              В ручном режиме выключен тумблер «В Сети». Текущие параметры
              стенда недоступны, пока оператор не подключится.
            </span>
          </div>

          <!-- Ни одного активного источника -->
          <div
            v-else
            class="observer-mode__placeholder"
            data-testid="ObserverMode-Placeholder"
          >
            <span class="observer-mode__placeholder-title">
              Процесс не запущен
            </span>
            <span class="observer-mode__placeholder-hint">
              Дождитесь, пока оператор начнёт работу в ручном или автоматическом
              режиме — информация появится здесь автоматически.
            </span>
          </div>
        </div>

        <!-- RIGHT 60%: sensor dashboard -->
        <SensorDashboard
          v-model:layout="dashboardLayout"
          :recording-key="dashboardRecordingKey"
          :recording-status="dashboardRecordingStatus"
        />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount, watch } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import ObserverModeCyclePanel from './components/ObserverModeCyclePanel.vue';
import ObserverModeManualPanel from './components/ObserverModeManualPanel.vue';
import SensorDashboard from '@/components/SensorDashboard/SensorDashboard.vue';
import { useCycleStore } from '@/stores/cycle';
import type { CycleStatus } from '@/stores/interfaces/cycle';
import { useCycleBroadcast } from './useCycleBroadcast';
import { useManualSubscriber } from './useManualBroadcast';

defineOptions({
  name: 'ObserverMode'
});

const cycleStore = useCycleStore();

useCycleBroadcast('subscriber');
const manualSnapshot = useManualSubscriber();

const showManual = computed(() => Boolean(manualSnapshot.value?.isOnline));

const dashboardRecordingStatus = computed<CycleStatus>(() =>
  showManual.value ? 'running' : cycleStore.cycleStatus
);

const dashboardRecordingKey = computed<string>(() =>
  showManual.value
    ? 'manual-mode'
    : `cycle:${cycleStore.selectedCycle?.id ?? 'none'}`
);

const STORAGE_KEY = 'om-dashboard-layout-v1';
const dashboardLayout = ref<
  { x: number; y: number; w: number; h: number; i: string }[]
>([]);

const pageRef = ref<InstanceType<typeof BasePage> | null>(null);
const isFullscreen = ref(false);

const handleFullscreenChange = (): void => {
  isFullscreen.value = Boolean(document.fullscreenElement);
};

const toggleFullscreen = async (): Promise<void> => {
  // BasePage рендерит <main>, забираем его DOM-узел
  const el = (pageRef.value as unknown as { $el?: HTMLElement } | null)?.$el;
  if (!el) return;

  if (document.fullscreenElement) {
    await document.exitFullscreen();
    return;
  }
  await el.requestFullscreen?.();
};

onMounted(() => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      dashboardLayout.value = JSON.parse(saved);
    } catch {
      dashboardLayout.value = [];
    }
  }

  document.addEventListener('fullscreenchange', handleFullscreenChange);
});

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange);
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => undefined);
  }
});

watch(
  dashboardLayout,
  newVal => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newVal));
  },
  { deep: true }
);
</script>

<style scoped>
.observer-mode {
  display: flex;
  flex-direction: column;
  height: calc(100dvh - 136px);
  min-height: calc(100dvh - 136px);
  overflow: hidden;
}

.observer-mode--fullscreen {
  height: 100dvh;
  min-height: 100dvh;
  padding: 16px 20px;
  background-color: var(--background-light-color, #f5f7fa);
}

:deep(.base-page__content) {
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}

/* ── Шапка: бейдж «только наблюдение» + кнопка fullscreen ─── */
.observer-mode__header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  min-height: 36px;
}

.observer-mode__badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border: 1px solid #d0d7de;
  border-radius: 6px;
  background: #fff;
  font-weight: 600;
  font-size: 15px;
  line-height: 1;
  color: #475569;
  user-select: none;
}

.observer-mode__fullscreen-btn {
  flex-shrink: 0;
}

/* ══════════════════════════ BODY 40/60 ══════════════════════════════════════ */
.observer-mode__body {
  display: flex;
  gap: 24px;
  align-items: flex-start;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.observer-mode__left {
  display: flex;
  flex-direction: column;
  flex: 0 0 40%;
  min-height: 0;
  min-width: 0;
  height: 100%;
}

.observer-mode__placeholder {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 24px;
  background-color: #ffffff;
  border: 1px dashed #d0d7de;
  border-radius: 10px;
}

.observer-mode__placeholder-title {
  font-size: 20px;
  font-weight: 500;
  color: #1f2937;
}

.observer-mode__placeholder-hint {
  font-size: 15px;
  color: #6b7280;
  line-height: 1.4;
}

/* ══════════════════════════ RESPONSIVE ══════════════════════════════════════ */
@media (max-width: 1050px) {
  .observer-mode {
    height: auto;
    min-height: 0;
    overflow: visible;
  }

  :deep(.base-page__content) {
    height: auto;
  }

  .observer-mode__body {
    flex-direction: column;
    overflow: visible;
  }

  .observer-mode__left {
    flex: 0 0 auto;
    width: 100%;
    height: auto;
  }
}
</style>
