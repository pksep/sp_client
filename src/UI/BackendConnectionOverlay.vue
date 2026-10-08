<template>
  <div
    aria-busy="true"
    aria-live="assertive"
    class="connection-overlay"
    role="alert"
  >
    <YLoader class="connection-overlay__loader" />
    <h1 class="connection-overlay__title">{{ title }}</h1>
    <p class="connection-overlay__message">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
import type { BackendConnectionStatus } from '@/stores/backend-connection';
import { computed } from 'vue';

const props = defineProps<{
  hasBeenOnline: boolean;
  status: BackendConnectionStatus;
}>();

const title = computed(() => {
  if (!props.hasBeenOnline) return 'Умный пресс запускается';
  if (props.status === 'recovering') return 'Соединение восстановлено';
  if (props.status === 'checking') return 'Проверяем доступность системы';
  return 'Система временно недоступна';
});

const message = computed(() => {
  if (!props.hasBeenOnline) {
    return 'Подготавливаем систему. Интерфейс откроется автоматически.';
  }
  if (props.status === 'recovering') return 'Загружаем актуальные данные';
  if (props.status === 'checking') return 'Это займёт несколько секунд';
  return 'Восстанавливаем соединение. Работа продолжится автоматически.';
});
</script>

<style scoped>
.connection-overlay {
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 280px;
  padding: 24px;
  box-sizing: border-box;
  color: #20242a;
  text-align: center;
  background: rgba(247, 249, 252, 0.97);
}

.connection-overlay__loader {
  width: 56px;
  height: 56px;
  margin-bottom: 24px;
}

.connection-overlay__title {
  max-width: 560px;
  margin: 0;
  font-size: 24px;
  line-height: 1.3;
  font-weight: 600;
  letter-spacing: 0;
}

.connection-overlay__message {
  max-width: 560px;
  margin: 10px 0 0;
  color: #5f6875;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: 0;
}

@media (max-width: 600px) {
  .connection-overlay__title {
    font-size: 21px;
  }

  .connection-overlay__message {
    font-size: 15px;
  }
}
</style>
