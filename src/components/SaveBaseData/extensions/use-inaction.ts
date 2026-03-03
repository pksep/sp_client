import { useSettingsStore } from '@/stores/settings';
import { showMessage } from '@/utils';
import { ModelInaction } from '@pksep/zod-shared';
import { computed, ref } from 'vue';

const useInaction = () => {
  const settingsStore = useSettingsStore();

  const inaction = ref<number>(0);
  const oldInaction = ref<number>(inaction.value);
  const isChangeValue = computed(() => inaction.value !== oldInaction.value);
  const isCanChange = computed(
    () => isChangeValue.value && inaction.value !== 0
  );

  const fetchInaction = async (): Promise<ModelInaction | null> => {
    const res = await settingsStore.fetchInactionHors();
    if (res !== null) {
      inaction.value = res.inaction;
      oldInaction.value = inaction.value;
    }

    return res;
  };

  const changeInaction = async (): Promise<void> => {
    if (inaction.value <= 0) {
      showMessage('', 'Бездействие не может быть меньше или равна 0', 'w');
      return;
    }

    const res = await settingsStore.fetchChangeInaction(inaction.value);

    if (!res) {
      showMessage('', 'Ошибка установки времени бездействия', 'e');
    } else {
      oldInaction.value = inaction.value;
      showMessage('', 'Время бездействия обновлено', 's');
    }
  };

  return { inaction, fetchInaction, changeInaction, isCanChange };
};

export default useInaction;
