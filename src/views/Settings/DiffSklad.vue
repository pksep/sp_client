<template>
  <BasePage class="diff-sclad" data-testid="diffSclad">
    <template #title>Дефицит на складе</template>

    <template #default>
      <div class="diff-sclad__content" data-testid="diffSclad-Content">
        <div class="diff-sclad__column" data-testid="diffSclad-Content-Column">
          <div
            class="diff-sclad__main"
            data-testid="diffSclad-Content-Column-Main"
          >
            <div
              class="diff-sclad__attr"
              data-testid="diffSclad-Content-Column-Main-Attr-1"
            >
              <div
                class="diff-sclad__attr-title"
                data-testid="diffSclad-Content-Column-Main-Attr-1-AttrTitle"
              >
                Минимальный остаток (месячное потребление):
              </div>

              <YInputNumber
                v-model="state.model.minRemainder"
                class="diff-sclad__input"
                data-testid="diffSclad-Content-Column-Main-Attr-1-Input"
                min="0"
              />
            </div>

            <div
              class="diff-sclad__attr"
              data-testid="diffSclad-Content-Column-Main-Attr-2"
            >
              <div
                class="diff-sclad__attr-title"
                data-testid="diffSclad-Content-Column-Main-Attr-2-AttrTitle"
              >
                Рекомендуемый остаток (месячное потребление):
              </div>

              <YInputNumber
                v-model="state.model.recommendedRemainder"
                class="diff-sclad__input"
                data-testid="diffSclad-Content-Column-Main-Attr-2-Input"
                min="0"
              />
            </div>
          </div>

          <YButton
            class="diff-sclad__button"
            data-testid="diffSclad-Content-Column-Main-Button"
            size="small"
            :disabled="isOldValues || !state.hasAcess"
            @click="unmountsSetUpdate"
          >
            Обновить
          </YButton>
        </div>
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { computed, ComputedRef, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDeficitStore } from '@/stores/deficit';
import BasePage from '@/components/BasePage/BasePage.vue';
import { ModelDeficit } from '@pksep/zod-shared';
import { showMessage } from '@/utils';
import { isEqual } from 'lodash';

const authStore = useAuthStore();
const deficitStore = useDeficitStore();

const isOldValues = computed(() => isEqual(state.model, state.oldValue));

const state = reactive<{
  id: null | number;
  loader: boolean;
  updateDeficit: boolean;
  model: {
    minRemainder: number;
    recommendedRemainder: number;
  };
  oldValue: {
    minRemainder: number;
    recommendedRemainder: number;
  };
  getDeficit: ComputedRef<ModelDeficit>;
  hasAcess: ComputedRef<boolean>;
}>({
  model: {
    minRemainder: 0,
    recommendedRemainder: 0
  },
  oldValue: {
    minRemainder: 0,
    recommendedRemainder: 0
  },
  id: null,
  loader: false,

  updateDeficit: false,
  getDeficit: computed(() => deficitStore.getDeficit),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'deficit', true)
  )
});

const unmountsSetUpdate = async () => {
  state.loader = true;
  const res = await deficitStore.fetchUpdateDeficit({
    minRemainder: state.model.minRemainder,
    recommendedRemainder: state.model.recommendedRemainder,
    id: state.id
  });

  if (res) {
    showMessage('', 'Дефицит обновлен', 's');
    state.oldValue.minRemainder = state.model.minRemainder;
    state.oldValue.recommendedRemainder = state.model.recommendedRemainder;
  } else {
    showMessage('', 'Ошибка обновления дефицита', 'e');
  }
  state.loader = false;

  state.updateDeficit = false;
};

onMounted(async () => {
  state.loader = true;
  await deficitStore.fetchDeficit();

  state.loader = false;

  if (state.getDeficit) {
    state.model.minRemainder = state.getDeficit.minRemainder;
    state.model.recommendedRemainder = state.getDeficit.recommendedRemainder;
    state.oldValue.minRemainder = state.getDeficit.minRemainder;
    state.oldValue.recommendedRemainder = state.getDeficit.recommendedRemainder;
    state.id = state.getDeficit.id;
  }
});
</script>

<style scoped>
.diff-sclad {
  --base-page-font-size: 16px;
}
.diff-sclad__content {
  display: flex;
  justify-content: flex-start;
}

.diff-sclad__column,
.diff-sclad__attr {
  display: flex;
  flex-direction: column;
}

.diff-sclad__column {
  gap: 10px;
}

.diff-sclad__main {
  padding: 20px;
  background-color: var(--white);
  display: flex;
  gap: 25px;
  border-radius: 5px;
}

.diff-sclad__attr {
  gap: 10px;
}

.diff-sclad__attr-title {
  color: #181818;
}

.diff-sclad__input {
  min-width: 300px;
  width: 100%;

  background-color: var(--background-light-color);
}

.diff-sclad__button {
  align-self: flex-end;
  padding: 11.5px 13px;
  height: 40px;
}
</style>
