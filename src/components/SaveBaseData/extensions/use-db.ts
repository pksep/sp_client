import { IAttrFile } from '@/stores/interfaces/settings';
import { useSettingsStore } from '@/stores/settings';
import { showMessage } from '@/utils';
import getDateFromNormal from '@/utils/date/get-date-from-normal';
import numword from '@/utils/word/numword';
import { storeToRefs } from 'pinia';
import { computed, ref } from 'vue';

const useDb = () => {
  const settingsStore = useSettingsStore();

  const { getDB } = storeToRefs(settingsStore);
  const choosedDb = ref<IAttrFile | null>(null);
  const isUpdateDb = ref<boolean>(false);

  const countBackups = computed(() => getDB.value.length);
  const countLabel = computed(() =>
    numword(countBackups.value, ['копия', 'копии', 'копий'])
  );

  const sortedDbByDateDesc = computed(() =>
    getDB.value
      .slice()
      .sort(
        (a, b) =>
          getDateFromNormal(b.date).getTime() -
          getDateFromNormal(a.date).getTime()
      )
  );

  const handleChooseDb = (attr: IAttrFile | null): void => {
    choosedDb.value = attr;
  };

  const fetchAllDump = async (): Promise<IAttrFile[]> => {
    return await settingsStore.fetchDB();
  };

  const pushNewDB = async (): Promise<void> => {
    const res = await settingsStore.fetchAddDB();
    if (res) showMessage('', 'Резервная копия успешно сгенерированна', 's');
    else showMessage('', 'Произошла ошибка на сервере', 'e');

    await fetchAllDump();
  };

  const dropDB = async (): Promise<void> => {
    if (!choosedDb.value) {
      showMessage('', 'Выберите резервную копию', '');
      return;
    }

    const res = await settingsStore.fetchDropDB(choosedDb.value.name);

    if (res) {
      showMessage('', 'Резервная копия успешно удалена', 's');
      choosedDb.value = null;
    }
  };

  const loadDb = async (): Promise<void> => {
    if (!choosedDb.value) {
      showMessage('', 'Выберите резервную копию', '');
      return;
    }

    await settingsStore.fetchLoadDb(choosedDb.value.name, isUpdateDb.value);

    showMessage('', 'Резервная копия успешно загружена', 's');
  };

  const downloadDb = async (): Promise<void> => {
    if (!choosedDb.value) {
      showMessage('', 'Выберите резервную копию', '');
      return;
    }

    const res = await settingsStore.fetchDownloadDb(choosedDb.value.name);

    if (!res) {
      showMessage('', 'Произошла ошибка при скачивание резервной копии', 'e');
    }
  };

  return {
    getDB,
    choosedDb,
    countBackups,
    countLabel,
    isUpdateDb,
    sortedDbByDateDesc,

    handleChooseDb,
    fetchAllDump,
    pushNewDB,
    dropDB,
    loadDb,
    downloadDb
  };
};

export default useDb;
