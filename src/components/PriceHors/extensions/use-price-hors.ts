import { useNormHoursStore } from '@/stores/norm-hours';
import { showMessage } from '@/utils';
import { ModelNormHours } from '@pksep/zod-shared';
import { computed, onMounted, ref, toRaw } from 'vue';

const usePriceHors = () => {
  const normHoursStore = useNormHoursStore();

  const horsElement = ref<ModelNormHours | null>(null);
  const oldHorsElement = ref<ModelNormHours | null>(null);

  const isOldValue = computed(() => {
    if (!horsElement.value || !oldHorsElement.value) return true;
    return horsElement.value?.value === oldHorsElement.value?.value;
  });

  const updateHors = async (): Promise<void> => {
    const res = await normHoursStore.fetchUpdateNormHours(horsElement.value);

    if (res) {
      showMessage('', 'Норма-часа изменена', 's');
      oldHorsElement.value.value = horsElement.value.value;
    } else {
      showMessage('', 'Ошибка изменения норма-часа', 'e');
    }
  };

  const getNormHourse = async (): Promise<void> => {
    await normHoursStore.fetchGetNormHourse();
  };

  onMounted(async () => {
    await normHoursStore.fetchGetNormHourse();
    horsElement.value = structuredClone(toRaw(normHoursStore.getNormHours));
    oldHorsElement.value = structuredClone(toRaw(normHoursStore.getNormHours));
  });

  return { horsElement, oldHorsElement, isOldValue, updateHors, getNormHourse };
};

export default usePriceHors;
