<template>
  <BasePage class="main-page" data-testid="MainPage">
    <template #title> Главная панель / Навигация </template>

    <template #default>
      <!-- Настройки (Фильтры) - в левом верхнем углу -->
      <div class="main-page__settings">
        <YBaseFilter
          v-if="authStore.isAdmin"
          :key="selectedMode || 'all'"
          class="main-page__filter"
          title="Режим работы:"
          is-posible-to-clear
          :default-option="selectedModeLabel"
          :options="modeOptions"
          @change="handleModeChange"
        />

        <YBaseFilter
          v-if="authStore.isAdmin"
          class="main-page__filter"
          default-option="Любое управление"
          title="Управление:"
          is-posible-to-clear
          :options="controlOptions"
          @change="handleControlChange"
        />
        <CycleTesting />
      </div>
    </template>

    <template #navigation>
      <div class="main-page__sections">
        <!-- Верхний ряд (Ручной/Авто) -->
        <div v-if="topFilteredCards.length" class="main-page__row">
          <YCard
            v-for="(card, index) in topFilteredCards"
            :key="index"
            class="main-page__card"
            @click="handleCardClick(card)"
          >
            <span class="main-page__card-text">{{ card.title }}</span>
          </YCard>
        </div>

        <!-- Нижний ряд (Отчёты/Наблюдатель) -->
        <div v-if="bottomFilteredCards.length" class="main-page__row">
          <YCard
            v-for="(card, index) in bottomFilteredCards"
            :key="index"
            class="main-page__card"
            @click="handleCardClick(card)"
          >
            <span class="main-page__card-text">{{ card.title }}</span>
          </YCard>
        </div>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import CycleTesting from './CycleTesting.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useRouter } from 'vue-router';
import { openManualMode } from '@/router/modules/manual-entry';
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import {
  isWorkMode,
  useSystemSettingsStore,
  WorkMode
} from '@/stores/system-settings';

defineOptions({
  name: 'MainPage'
});

const router = useRouter();
const authStore = useAuthStore();
const systemSettingsStore = useSystemSettingsStore();

// Опции для фильтров
const modeOptions = [
  { key: 'manual', value: 'Ручной' },
  { key: 'auto', value: 'Автоматический' }
];

const controlOptions = [
  { key: 'stand', value: 'Стенд' },
  { key: 'computer', value: 'Компьютер' },
  { key: 'both', value: 'Стенд и компьютер' }
];

const selectedControl = ref<string>('');

const selectedMode = computed(() => systemSettingsStore.getWorkMode || '');

const selectedModeLabel = computed(() => {
  return (
    modeOptions.find(option => option.key === selectedMode.value)?.value ||
    'Все режимы'
  );
});

const normalizeModeValue = (value: unknown): WorkMode | null => {
  return isWorkMode(value) ? value : null;
};

const handleModeChange = async (val: string | null) => {
  await systemSettingsStore.updateWorkMode(normalizeModeValue(val));
};

const handleControlChange = (val: string | null) => {
  selectedControl.value = val && val !== 'null' ? val : '';
};

interface MainPageCard {
  title: string;
  route: string;
  modes: WorkMode[];
  controls: string[];
  position: 'top' | 'bottom';
  workMode?: WorkMode;
  adminOnly?: boolean;
}

const cardsData: MainPageCard[] = [
  {
    title: 'Ручной режим',
    route: '/production/manual',
    modes: ['manual'],
    controls: ['stand', 'computer', 'both'],
    position: 'top',
    workMode: 'manual'
  },
  {
    title: 'Автоматический режим',
    route: '/production/auto',
    modes: ['auto'],
    controls: ['stand', 'computer', 'both'],
    position: 'top',
    workMode: 'auto'
  },
  {
    title: 'Мониторинг',
    route: '/monitoring',
    modes: ['manual', 'auto'],
    controls: ['stand', 'computer', 'both'],
    position: 'bottom'
  },
  {
    title: 'Отчёты',
    route: '/storage',
    modes: ['manual', 'auto'],
    controls: ['stand', 'computer', 'both'],
    position: 'bottom',
    adminOnly: true
  },
  {
    title: 'Режим наблюдателя',
    route: '/production/observer',
    modes: ['manual', 'auto'],
    controls: ['stand', 'computer', 'both'],
    position: 'bottom',
    adminOnly: true
  }
];

// Утилита фильтрации
const getFiltered = (position: string) => {
  return cardsData.filter(card => {
    if (card.position !== position) return false;
    if (authStore.isObserver)
      return card.route === '/storage' || card.route === '/production/observer';
    if (card.adminOnly && !authStore.isAdmin) return false;
    if (
      selectedMode.value &&
      card.workMode &&
      card.workMode !== selectedMode.value
    ) {
      return false;
    }
    const isModeMatch =
      !selectedMode.value || card.modes.includes(selectedMode.value);
    const isControlMatch =
      !selectedControl.value || card.controls.includes(selectedControl.value);
    return isModeMatch && isControlMatch;
  });
};

const topFilteredCards = computed(() => getFiltered('top'));
const bottomFilteredCards = computed(() => getFiltered('bottom'));

const handleCardClick = (card: MainPageCard): void => {
  if (card.workMode === 'manual') {
    void openManualMode(router);
    return;
  }

  if (card.route) {
    router.push({ path: card.route });
  }
};

onMounted(() => {
  systemSettingsStore.fetchCurrent();
});
</script>

<style scoped>
:global(.container:has(> .main-page)) {
  display: flex;
  box-sizing: border-box;
  height: calc(100dvh - var(--desktop-header-height));
}

.main-page {
  display: grid;
  flex: 1;
  min-height: 0;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: minmax(max-content, 1fr) auto minmax(0, 1fr);
  gap: 0;
}

.main-page :deep(.base-page__content) {
  padding-bottom: 16px;
}

.main-page__settings {
  margin-top: 24px;
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 24px;
}

.main-page__filter {
  width: 237px;
}

.main-page__filter :deep(.filter__header),
.main-page :deep(.main-page__testing) {
  min-height: 48px;
}

.main-page__filter :deep(.filter__header) {
  width: 100%;
  max-width: 100%;
}

.main-page :deep(.main-page__testing) {
  padding: 0 10px;
}

@media (max-width: 700px) {
  .main-page__filter,
  .main-page :deep(.main-page__testing) {
    width: 100%;
  }
}

.main-page__sections {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  background-color: var(--background-primary-color, #e8eef8);
  padding: 50px 60px;
  border-radius: 12px;
  width: fit-content;
  max-width: 100%;
  box-sizing: border-box;
  justify-self: center;
}

.main-page__row {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
  gap: 40px;
}

.main-page__card {
  width: 280px;
  height: 140px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
  margin: 0;
}

.main-page__card:hover {
  transform: translateY(-4px);
  box-shadow:
    0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

.main-page__card-text {
  font-size: 18px;
  font-weight: 500;
  color: #374151;
  text-align: center;
  line-height: 1.4;
  padding: 0 16px;
}
</style>
