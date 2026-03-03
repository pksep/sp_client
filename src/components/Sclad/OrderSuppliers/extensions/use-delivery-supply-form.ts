import useDelivery from '@/api/delivery';
import useDeliverChoosedTable from '@/components/Delivery/extensions/use-delivery-choosed-table';
import { IDeliveryItem } from '@/components/Delivery/interface';
import useCalendar from '@/extensions/use-calendar';
import { useEdizmStore } from '@/stores/edizm';
import { showMessage } from '@/utils';
import { getUTCDate } from '@/utils/date/get-utc-date';
import { isClientError } from '@pksep/reqi';
import {
  DELIVERY_POSITION_LIST_ITEM,
  ModelCompany,
  ModelDeliveries,
  ModelDocuments
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { onMounted, reactive } from 'vue';

const useDeliverySupplyForm = () => {
  const edizmStore = useEdizmStore();

  const { allTypeEdizm } = storeToRefs(edizmStore);
  const { fetchNewDeliveries } = useDelivery();
  const { date, handleChange: handleCalendar } = useCalendar({
    defaultDate: new Date()
  });

  const {
    state: stateDilveryTable,
    addDeliveryItem,
    deleteDeliveryItem,
    replacementDeliveryItem
  } = useDeliverChoosedTable();

  const state = reactive<{
    description: string;
    documents: ModelDocuments[];
    numberAccount: string;
    sum: number | string;
    nds: number;
    company: ModelCompany | null;
  }>({
    description: '',
    documents: [],
    numberAccount: '',
    sum: 0,
    nds: 20,
    company: null
  });

  const stateErrors = reactive<{
    deliveryItems: string;
    company: string;
    numberAccount: string;
  }>({
    company: '',
    deliveryItems: '',
    numberAccount: ''
  });

  const unmountDescription = (description: string): void => {
    state.description = description;
  };

  const unmountDocuments = (documents: ModelDocuments[]): void => {
    state.documents = documents;
  };

  const unmountChangeProvider = (company: ModelCompany): void => {
    state.company = company;
  };

  /**
   * Обрабатывает очистку поставщика
   */
  const unmountClearProvider = (): void => {
    state.company = null;
  };

  /**
   * Созданает заказ от поставщика
   * @returns
   */
  const createDelivery = async (): Promise<ModelDeliveries | null> => {
    const isCorrect = isCorrectForm();

    // если в форме ошибка, то показываем ее
    if (!isCorrect) {
      showErros();
      return null;
    }

    const deliveryPositionList = getDeliveryListItem(stateDilveryTable.items);
    const documentsIds = state.documents.map(document => document.id);

    try {
      const delivery = await fetchNewDeliveries({
        count: Number(state.sum),
        dateShipments: getUTCDate(date.value).toString(),
        deliveryPositionList,
        description: state.description,
        nds: Number(state.nds),
        numberCheck: state.numberAccount,
        companyId: state.company.id,
        documentsIds
      });

      showMessage('', 'Доставка создана', 's');

      return delivery;
    } catch (error) {
      if (isClientError(error)) {
        showMessage('', error.message, 'w');
      }
    }
  };

  const getDeliveryListItem = (
    items: IDeliveryItem[]
  ): DELIVERY_POSITION_LIST_ITEM[] =>
    items.map<DELIVERY_POSITION_LIST_ITEM>(item => {
      const ezId = item.unitId || 1;

      return {
        coming: 0,
        description: item.description,
        entityId: item.entityId,
        ezId,
        quantity: Number(item.quantity),
        sum: item.sum,
        type: item.type,
        shipped: 0
      };
    });

  /**
   * Проверяет на корректность данных в форме
   * @returns
   */
  const isCorrectForm = (): boolean => {
    // очищаем ошибки, если они были
    clearErrors();
    let isCorrect = true;

    // создаем массив функций проверок
    const checks: (() => boolean)[] = [
      checkProvider,
      checkDeliveryItems,
      checkAccounts
    ];

    // проходимся в массиве по функция и проверяем данные
    for (const check of checks) {
      const isCurrentCheck = check();

      if (isCorrect) isCorrect = isCurrentCheck;
    }

    return isCorrect;
  };

  const checkProvider = (): boolean => {
    if (!state.company) {
      stateErrors.company = 'Необходимо выбрать поставщика';
    }
    return true;
  };

  const checkDeliveryItems = (): boolean => {
    const countAvailable = stateDilveryTable.items.filter(
      item => item.quantity > 0
    ).length;

    if (countAvailable > 0) return true;

    stateErrors.deliveryItems =
      'Хотя бы у 1 элемента количество должно быть больше 0';
    return false;
  };

  const checkAccounts = (): boolean => {
    if (!state.numberAccount) {
      stateErrors.numberAccount = 'Необходимо ввести номер счета';
    }

    return Boolean(state.numberAccount);
  };

  /**
   * Сбрасывает данные формы
   */
  const resetForm = (): void => {
    state.description = '';
    state.documents = [];
    state.numberAccount = '';
    state.sum = 0;
    state.nds = 20;
    state.company = null;
    clearErrors();
  };

  const showErros = (): void => {
    const errorsMessage = Object.values(stateErrors).filter(
      message => message !== ''
    );

    showMessage('', errorsMessage[0], 'w');
  };

  const clearErrors = (): void => {
    stateErrors.deliveryItems = '';
    stateErrors.company = '';
    stateErrors.numberAccount = '';
  };

  onMounted(async () => {
    if (allTypeEdizm.value.length === 0) {
      await edizmStore.getAllTypeEdizm();
    }
  });

  return {
    state,
    stateDilveryTable,
    date,
    handleCalendar,
    unmountDescription,
    unmountDocuments,
    unmountClearProvider,
    unmountChangeProvider,
    addDeliveryItem,
    deleteDeliveryItem,
    resetForm,
    replacementDeliveryItem,
    createDelivery
  };
};

export default useDeliverySupplyForm;
