<template>
  <BasePage data-testid="MainPage">
    <template #title> Выбор режима пресса </template>

    <template #default>
      <div class="main-page__content-wrapper">
        <div class="main-page__content">
          <YCard
            class="main-page__card"
            @click="goToMode('/production/manual')"
          >
            <span class="main-page__card-text">Ручной режим</span>
          </YCard>

          <YCard class="main-page__card" @click="goToMode('/production/auto')">
            <span class="main-page__card-text">Автоматический<br />режим</span>
          </YCard>
        </div>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import { useRouter } from 'vue-router';

defineOptions({
  name: 'MainPage'
});

const router = useRouter();

const goToMode = (routeName: string) => {
  router.push({ path: routeName });
};
</script>

<style scoped>
.main-page__content-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  min-height: calc(100vh - 180px);
}

.main-page__content {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  background-color: var(--background-primary-color, #e8eef8);
  border-radius: 12px;
  width: 540px;
  height: 260px;
}

.main-page__card {
  width: 220px;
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
  font-size: 14px;
  font-weight: 400;
  color: #374151;
  text-align: center;
  line-height: 1.4;
}
</style>
