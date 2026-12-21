<template>
  <YButton
    class="main-page__testing"
    data-testid="MainPage-Testing"
    @click="showTests"
  >
    {{ label }}
  </YButton>
  <ModalRight
    v-if="open"
    :open="true"
    position="right"
    width="min(540px, 100vw)"
    data-testid="CycleTesting"
    @unmount-close="open = false"
  >
    <template #title>Тестирование</template>
    <div class="tests" :aria-busy="loading">
      <YButton v-if="failed" @click="refresh">Повторить загрузку</YButton>
      <p v-else-if="!loading && !tests.length">Нет активных тестов</p>
      <article
        v-for="test in tests"
        :key="test.id"
        class="tests__item"
        :data-testid="'CycleTesting-' + test.id"
      >
        <h3>{{ test.name }}</h3>
        <p v-if="test.description">{{ test.description }}</p>
        <div class="tests__actions">
          <span :class="{ tests__passed: test.passed }">
            {{ test.passed ? 'Пройден' : 'Не пройден' }}
          </span>
          <YButton
            v-if="!auth.isObserver"
            size="small"
            :disabled="loading || failed"
            @click="selectTest(test.id)"
            >Запустить</YButton
          >
        </div>
      </article>
    </div>
    <template #bottom>
      <div class="tests__footer">
        <YButton @click="open = false">Закрыть</YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ModalRight from '@/UI/ModalRight.vue';
import { useAuthStore } from '@/stores/auth';
import { useCycleStore } from '@/stores/cycle';
import type { CycleTest } from '@/stores/interfaces/cycle';
import useCyclesApi from '@/api/cycles';
import { testProgress } from '@/utils/cycle-catalog';
import { showMessage } from '@/utils';

const auth = useAuthStore();
const cycles = useCycleStore();
const api = useCyclesApi();
const router = useRouter();
const route = useRoute();
const tests = ref<CycleTest[]>([]);
const open = ref(route.query.testing === '1');
const failed = ref(false);
const loading = ref(false);
const loaded = ref(false);
const label = computed(() => {
  if (failed.value) return 'Тесты недоступны';
  if (!loaded.value) return 'Загрузка тестов…';

  return testProgress(tests.value);
});

let timer: ReturnType<typeof setTimeout>;
let disposed = false;

async function refresh(): Promise<void> {
  if (loading.value || disposed) return;

  clearTimeout(timer);
  loading.value = true;
  try {
    const list = await api.testChecklist();
    if (disposed) return;
    if (!Array.isArray(list)) throw new Error();

    tests.value = list;
    failed.value = false;
    loaded.value = true;
  } catch {
    if (disposed) return;

    if (!failed.value || open.value)
      showMessage('', 'Не удалось загрузить тестовые циклы', 'e');
    failed.value = true;
    tests.value = [];
  } finally {
    loading.value = false;
    if (!disposed) timer = setTimeout(refresh, 30_000);
  }
}

function showTests(): void {
  open.value = true;
  void refresh();
}

async function selectTest(id: number): Promise<void> {
  if (auth.isObserver || loading.value || failed.value) return;
  if (cycles.cycleStatus === 'running' || cycles.cycleStatus === 'paused') {
    showMessage('', 'Сначала завершите текущий цикл', 'w');
    return;
  }

  await router.push({ name: 'auto-mode', query: { testCycle: String(id) } });
}

onMounted((): void => {
  void refresh();
  window.addEventListener('focus', refresh);
});

onBeforeUnmount((): void => {
  disposed = true;
  clearTimeout(timer);
  window.removeEventListener('focus', refresh);
});
</script>

<style scoped>
.tests {
  display: grid;
  gap: 12px;
}
.tests__item {
  display: grid;
  padding: 16px;
  gap: 10px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  overflow-wrap: anywhere;
}
.tests__item h3,
.tests__item p {
  margin: 0;
  white-space: pre-wrap;
}
.tests__item h3 {
  font-size: 17px;
}
.tests__actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: var(--text-neutral-color);
}
.tests__footer {
  display: flex;
  justify-content: center;
  width: 100%;
}
.tests__passed {
  color: #197442;
}
</style>
