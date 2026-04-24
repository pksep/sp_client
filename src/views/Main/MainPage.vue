<template>
  <BasePage data-testid="MainPage">
    <template #title> Главная панель / Навигация </template>

    <template #default>
      <div class="main-page__content-wrapper">
        <!-- Настройки (Фильтры) - в левом верхнем углу -->
        <div class="main-page__settings">
          <YBaseFilter
            class="main-page__filter"
            default-option="Все режимы"
            title="Режим работы:"
            is-posible-to-clear
            :options="modeOptions"
            @change="handleModeChange"
          />

          <YBaseFilter
            class="main-page__filter"
            default-option="Любое управление"
            title="Управление:"
            is-posible-to-clear
            :options="controlOptions"
            @change="handleControlChange"
          />
        </div>

        <!-- Отображаемые карточки на синем фоне -->
        <div class="main-page__sections">
          <!-- Верхний ряд (Ручной/Авто) -->
          <div class="main-page__row">
            <YCard
              v-for="(card, index) in topFilteredCards"
              :key="index"
              class="main-page__card"
              @click="handleCardClick(card)"
            >
              <span class="main-page__card-text">{{ card.title }}</span>
            </YCard>
          </div>

          <!-- Нижний ряд (Библиотека/Наблюдатель) -->
          <div class="main-page__row">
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
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import { useRouter } from 'vue-router';
import { ref, computed } from 'vue';

defineOptions({
  name: 'MainPage'
});

const router = useRouter();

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

const selectedMode = ref<string>('');
const selectedControl = ref<string>('');

const handleModeChange = (val: string) => {
  selectedMode.value = val;
};

const handleControlChange = (val: string) => {
  selectedControl.value = val;
};

const cardsData = [
  {
    title: 'Ручной режим',
    route: '/production/manual',
    modes: ['manual'],
    controls: ['stand', 'computer', 'both'],
    position: 'top'
  },
  {
    title: 'Автоматический режим',
    route: '/production/auto',
    modes: ['auto'],
    controls: ['stand', 'computer', 'both'],
    position: 'top'
  },
  {
    title: 'Библиотека данных',
    route: '',
    modes: ['manual', 'auto'],
    controls: ['stand', 'computer', 'both'],
    position: 'bottom'
  },
  {
    title: 'Режим наблюдателя',
    route: '/production/observer',
    modes: ['manual', 'auto'],
    controls: ['stand', 'computer', 'both'],
    position: 'bottom'
  }
];

// Утилита фильтрации
const getFiltered = (position: string) => {
  return cardsData.filter(card => {
    if (card.position !== position) return false;
    const isModeMatch =
      !selectedMode.value || card.modes.includes(selectedMode.value);
    const isControlMatch =
      !selectedControl.value || card.controls.includes(selectedControl.value);
    return isModeMatch && isControlMatch;
  });
};

const topFilteredCards = computed(() => getFiltered('top'));
const bottomFilteredCards = computed(() => getFiltered('bottom'));

const handleCardClick = (card: (typeof cardsData)[0]) => {
  if (card.route) {
    router.push({ path: card.route });
  }
};
</script>

<style scoped>
.main-page__content-wrapper {
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-top: 24px;
  gap: 30px;
}

.main-page__settings {
  display: flex;
  align-items: flex-end;
  gap: 24px;
}

.main-page__filter {
  width: 220px;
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
  align-self: center;
}

.main-page__row {
  display: flex;
  flex-direction: row;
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
