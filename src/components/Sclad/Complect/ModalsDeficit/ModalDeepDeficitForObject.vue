<template>
  <ModalRight
    v-bind="props"
    class="modal-deep-deficit-for-object"
    width="1723px"
    :loader="state.loader"
    @unmount-close="$emit('unmount-close')"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title> Полный дефицит на комплектацию </template>

    <template #default>
      <div
        id="modal-deep-deficit-for-object-content"
        class="modal-deep-deficit-for-object__content"
      >
        <div class="modal-deep-deficit-for-object__row">
          <DeficitObjectTable
            class="modal-deep-deficit-for-object__table"
            :data-testid="`${props.dataTestid}-Content-DeficitObjectTable`"
            :item="state.izd"
          />

          <TableAssemblyOrdes
            class="modal-deep-deficit-for-object__info"
            :shipemnt-orders="stateOrders.shipmentOrders"
            :storage-orders="stateOrders.storageOrders"
            :total-shipment-count="stateOrders.allKolvoLeftToDo"
            :total-storage-count="stateOrders.allKolvoSclad"
          />
        </div>

        <div class="modal-deep-deficit-for-object__complectation-content">
          <div class="modal-deep-deficit-for-object__complectation-info">
            <div class="modal-deep-deficit-for-object__label">
              <span class="modal-deep-deficit-for-object__attention">*</span
              >Дефицит сборок=(Свободное кол-во+Собранные наборы)-Потребность
            </div>

            <div class="modal-deep-deficit-for-object__label">
              <span class="modal-deep-deficit-for-object__attention">*</span
              >Дефицит деталей и материалов=(Свободное кол-во+Собранные
              наборы*кол-во на ед.)-Потребность
            </div>
          </div>

          <Accordion
            class="modal-deep-deficit-for-object__accordion"
            title="Комплектация"
            type="minor"
            open
          >
            <DeficitComplectationTable
              ref="tableComplectation"
              class="modal-deep-deficit-for-object__table"
              is-full
              is-select
              :items="stateComplectation.complectations"
              @unmount-select="unmountSelectComplectation"
            />
          </Accordion>
        </div>
      </div>
    </template>

    <template #bottom>
      <div class="modal-deep-deficit-for-object__buttons">
        <YButton
          class="modal-deep-deficit-for-object__button"
          type="outline"
          autofocus
          @click="handleRefresh"
        >
          Обновить
        </YButton>

        <YButton
          class="modal-deep-deficit-for-object__button"
          type="outline"
          :disabled="isDisabledComplectationPrintButton"
          @click="handlePrintComplectation"
        >
          <template #left-icon>
            <YIcon
              class="modal-deep-deficit-for-object__icon"
              height="16"
              name="printer"
              width="16"
            />
          </template>

          <template #default> Печать комплектации </template>
        </YButton>

        <YButton
          class="modal-deep-deficit-for-object__button"
          type="outline"
          @click="handlePrintModal"
        >
          <template #left-icon>
            <YIcon
              class="modal-deep-deficit-for-object__icon"
              height="16"
              name="printer"
              width="16"
            />
          </template>

          <template #default> Печать страницы </template>
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import useAssemblyOrders from '@/components/Assembly/extenstions/use-assembly-orders';
import TableAssemblyOrdes from '@/components/Assembly/TableAssemblyOrders.vue';
import DeficitComplectationTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitComplectationTable.vue';
import DeficitObjectTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitObjectTable.vue';
import useDeficitComplectation from '@/components/Sclad/Complect/ModalsDeficit/extensions/use-deficit-complectation';
import {
  IDeepDeficitForObjectProps,
  IDeficitComplectationArrItems,
  IDeficitObjectItem
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { IzdType, ModelAssemble, moreMinusNum } from '@pksep/zod-shared';
import printJS from 'print-js';
import { computed, reactive, useTemplateRef, watch } from 'vue';

defineOptions({
  name: 'ModalDeepDeficitForObject'
});

const { setOrders, state: stateOrders, resetOrders } = useAssemblyOrders();
const {
  setDeepComplectations,
  state: stateComplectation,
  resetComplectations
} = useDeficitComplectation();

const props = withDefaults(defineProps<IDeepDeficitForObjectProps>(), {
  dataTestid: 'ModalDeepDeficitForObject'
});

defineEmits<IYModalEmit>();

const state = reactive<{
  assembly: ModelAssemble | null;
  loader: boolean;
  izd: IDeficitObjectItem | null;
  selectedItems: IDeficitComplectationArrItems<number>[] | null;
}>({
  assembly: null,
  loader: false,
  izd: null,
  selectedItems: []
});

const isDisabledComplectationPrintButton = computed<boolean>(() => {
  if (state?.selectedItems?.length === 0) return true;
  return (
    state.selectedItems?.map(categories => categories?.items).flat().length ===
    0
  );
});

const tableComplectationRef = useTemplateRef('tableComplectation');

const unmountSelectComplectation = (
  items: IDeficitComplectationArrItems<number>[]
) => {
  state.selectedItems = reactive(items);
};

/**
 * Обрабатывае клик по кнопке обновить
 *
 * Обновляет данные
 */
const handleRefresh = (): void => {
  reset();
  init();
};

/**
 * Обрабатывает клик по кнопке печати страницы
 *
 * Печатает содержимое модального окна
 */
const handlePrintModal = (): void => {
  printJS({
    printable: 'modal-deep-deficit-for-object-content',
    type: 'html',
    maxWidth: 2163,
    documentTitle: 'Полный дефицит на комплектацию',
    targetStyles: ['*'],
    style: `
      @media print {
        * {
        overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.7;
        }
      }
    `
  });
};

/**
 * Обрабатывает клик по кнопке печати комплектации
 *
 * Печатает содержимое комплектации исключая не выбранные позиции,
 * убирает элемент интерактивности
 */
const handlePrintComplectation = (): void => {
  if (!tableComplectationRef.value) return;

  // Клонируем таблицу, чтобы не мутировать основную на странице
  const cloneTable = tableComplectationRef.value.$el.cloneNode(true);

  // Получаем выбранные id в формате категория-id
  const selectedIds = state.selectedItems.flatMap(items =>
    items.items.map(id => `${items.label}-${id}`)
  );

  // получаем tBody
  const tBody = cloneTable.querySelector('tbody');

  if (!tBody) return;

  // Получаем строки позиций
  const rows: HTMLTableRowElement[] = tBody.querySelectorAll(
    '.deficit-complectation-table__row_item'
  );

  // Удаляем строки, которые не выбраны
  rows.forEach(row => {
    if (!selectedIds.includes(row.id)) {
      row.remove();
    }
  });

  // Получаем длинные строки, чтобы сократить colspan из-за исчезновения интерактиных колонок (checkbox, popover)
  const tdWithColspan: HTMLTableCellElement[] = tBody.querySelectorAll(
    '.deficit-complectation-table__td[colspan]'
  );

  const longTd = Array.from(tdWithColspan).filter(td => td.colSpan > 10);

  longTd.forEach(td => {
    td.colSpan = td.colSpan - 2;
  });

  // Получаем строки категорий
  const rowTitle: HTMLTableRowElement[] = tBody.querySelectorAll(
    '.deficit-complectation-table__row_title'
  );

  // Удаляем строки категорий, если не выбрана ни одна позиция из категории
  for (const row of rowTitle) {
    const isEmptyCategories =
      state.selectedItems.find(items => items.label === row.id).items.length ===
      0;

    if (isEmptyCategories) row.remove();
  }

  // Получаем все исппользуемые стили
  const styles = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map(node => node.outerHTML)
    .join('\n');

  // Печатаем
  printJS({
    printable: cloneTable.outerHTML,
    type: 'raw-html',
    documentTitle: 'Полный дефицит на комплектацию',
    style: ` 
     ${styles}

     @page {
          size: A4 landscape !important;
          margin: 10mm
        }
    
      @media print {
        .no-print {
          display: none !important;
        }

        table {
          max-width: 100% !important;
        }
        body {
        paddign: 2px !important;
          zoom: 0.5 !important;
        }
      }
    `
  });
};

/**
 * Получает, форматирует и устанавливает изделие
 */
const setIzd = (): void => {
  if (!state.assembly) return;

  const assembly = state.assembly;
  const cbed = assembly.cbed;

  // получаем даты
  const dateShipment = getLocalDate(assembly?.shipment?.date_shipments, '-');
  const dateUrgency = getLocalDate(assembly?.shipment?.date_by_urgency, '-');

  // получаем тип
  const type: IzdType = assembly.product ? IzdType.product : IzdType.cbed;

  state.izd = {
    assemblyId: assembly.id,
    completedKits: assembly.collected,
    dateShipment,
    dateUrgency,
    designation: cbed.designation,
    id: cbed.id,
    name: cbed.name,
    image: cbed.ava_path,
    ordered: moreMinusNum(assembly.kolvo_shipments - assembly.kolvo_create),
    requiredKits: moreMinusNum(
      state.assembly?.kolvo_shipments -
        state.assembly?.kolvo_create -
        state.assembly?.collected
    ),
    type,
    attention: cbed.attention,
    discontinued: cbed.discontinued,
    description: cbed.description
  };
};

const init = async (): Promise<void> => {
  if (!props.assembly) {
    showMessage('', 'Ошибка получение сборки', 'e');
    return;
  }

  state.assembly = props.assembly;
  setIzd();

  state.loader = true;

  const promises = [
    setOrders(state.assembly),
    setDeepComplectations(props.assembly)
  ];

  await Promise.all(promises);

  state.loader = false;
};

const reset = (): void => {
  resetComplectations();
  resetOrders();
  state.selectedItems = [];
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      await init();
    } else {
      reset();
    }
  }
);
</script>

<style scoped>
.modal-deep-deficit-for-object {
}
.modal-deep-deficit-for-object__content,
.modal-deep-deficit-for-object__complectation-content,
.modal-deep-deficit-for-object__complectation-info {
  display: flex;
  flex-direction: column;
}

.modal-deep-deficit-for-object__content {
  gap: 20px;
}

.modal-deep-deficit-for-object__row {
  display: flex;
  gap: 15px;
  align-items: flex-start;
}

.modal-deep-deficit-for-object__complectation-content,
.modal-deep-deficit-for-object__complectation-info {
  gap: 10px;
}

.modal-deep-deficit-for-object__info {
  width: 552px;
}

.modal-deep-deficit-for-object__complectation-content {
}

.modal-deep-deficit-for-object__complectation-info {
  font-size: 14px;
}

.modal-deep-deficit-for-object__label {
}

.modal-deep-deficit-for-object__accordion {
}

.modal-deep-deficit-for-object__table {
}

.modal-deep-deficit-for-object__attention {
  color: var(--error-dark-color);
}

.modal-deep-deficit-for-object__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
}

.modal-deep-deficit-for-object__button {
}

.modal-deep-deficit-for-object__icon {
}
</style>
