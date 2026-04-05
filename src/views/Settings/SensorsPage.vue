<template>
  <BasePage data-testid="SensorsPage">
    <template #title>Датчики</template>

    <template #default>
      <div class="sensors-page__placeholder">
        <span class="sensors-page__icon">📡</span>
        <p class="sensors-page__text">
          Раздел «Датчики» находится в разработке
        </p>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';

defineOptions({ name: 'SensorsPage' });
</script>

<style scoped>
.sensors-page__placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 48px 24px;
  color: #6b7280;
}

.sensors-page__icon {
  font-size: 48px;
}

.sensors-page__text {
  font-size: 14px;
  margin: 0;
}
</style>
