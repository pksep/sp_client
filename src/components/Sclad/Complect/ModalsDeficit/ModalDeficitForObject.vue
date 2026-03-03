<template>
  <ModalRight
    v-bind="props"
    class="modal-deficit-for-object"
    width="1536px"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-unmounted="unmountUnmounted"
  >
    <template #title> Краткий дефицит на комплектацию </template>

    <template #default>
      <YButton
        class="modal-deficit-for-object__button modal-deficit-for-object__button_full"
        size="small"
        type="outline"
        :data-testid="`${props.dataTestid}-ButtonFullDeficit`"
        @click="handleClickOnDeepDeficit"
      >
        Сформировать полный дефицит
      </YButton>

      <div
        ref="content"
        class="modal-deficit-for-object__content"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <DeficitObjectTable
          class="modal-deficit-for-object__table"
          is-full
          :data-testid="`${props.dataTestid}-Content-DeficitObjectTable`"
          :item="state.izd"
        />

        <Accordion
          class="modal-deficit-for-object__accordion"
          title="Комплектация"
          type="minor"
          open
          :data-testid="`${props.dataTestid}-Content-AccordionComplectation`"
        >
          <DeficitComplectationTable
            :data-testid="`${props.dataTestid}-Content-AccordionComplectation-DeficitComplectationTable`"
            :items="stateComplectation.complectations"
          />
        </Accordion>
      </div>

      <ModalDeepDeficitForObject
        :assembly="state.assembly"
        :open="state.isShowDeepDeficitModal"
        @unmount-close="unmountCloseModal"
      />
    </template>

    <template #bottom>
      <div
        class="modal-deficit-for-object__buttons"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <YButton
          class="modal-deficit-for-object__button"
          type="outline"
          :data-testid="`${props.dataTestid}-ButtonRefresh`"
          @click="handleRefresh"
        >
          Обновить
        </YButton>

        <YButton
          class="modal-deficit-for-object__button"
          type="outline"
          :data-testid="`${props.dataTestid}-ButtonPrintDeficit`"
          @click="handleClickPrint"
        >
          <template #left-icon>
            <YIcon
              class="modal-deficit-for-object__icon"
              height="16"
              name="printer"
              width="16"
              :data-testid="`${props.dataTestid}-ButtonPrintDeficit-Icon`"
            />
          </template>

          <template #default> Печать </template>
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import DeficitComplectationTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitComplectationTable.vue';
import DeficitObjectTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitObjectTable.vue';
import useDeficitComplectation from '@/components/Sclad/Complect/ModalsDeficit/extensions/use-deficit-complectation';
import {
  IDeficitObjectItem,
  IModalDeficitForObjectProps
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import ModalDeepDeficitForObject from '@/components/Sclad/Complect/ModalsDeficit/ModalDeepDeficitForObject.vue';
import { useAssembleStore } from '@/stores/assemble';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { IzdType, ModelAssemble, moreMinusNum } from '@pksep/zod-shared';
import printJS from 'print-js';
import { reactive, useTemplateRef, watch } from 'vue';

defineOptions({
  name: 'ModalDeficitForObject'
});

const assebleStore = useAssembleStore();
const {
  setComplectations,
  state: stateComplectation,
  resetComplectations
} = useDeficitComplectation();

const props = withDefaults(defineProps<IModalDeficitForObjectProps>(), {
  dataTestid: 'ModalDeficitForObject'
});
const emit = defineEmits<IYModalEmit>();

const state = reactive<{
  loader: boolean;
  assembly: ModelAssemble | null;
  izd: IDeficitObjectItem | null;
  isShowDeepDeficitModal: boolean;
}>({
  loader: false,
  assembly: null,
  izd: null,
  isShowDeepDeficitModal: false
});
const contentRef = useTemplateRef('content');

const unmountClose = () => emit('unmount-close');
const unmountEndAnimation = () => emit('unmount-end-animation');
const unmountUnmounted = () => emit('unmount-unmounted');

const unmountCloseModal = (): void => {
  state.isShowDeepDeficitModal = false;
};

const handleClickOnDeepDeficit = (): void => {
  state.isShowDeepDeficitModal = true;
};

const handleClickPrint = (): void => {
  if (!contentRef.value) return;

  // Получаем все исппользуемые стили
  const styles = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map(node => node.outerHTML)
    .join('\n');

  // Печатаем
  printJS({
    printable: contentRef.value.outerHTML,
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
          zoom: 0.62 !important;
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

const handleRefresh = async (): Promise<void> => {
  reset();
  init();
};

/**
 * Инициализация
 */
const init = async (): Promise<void> => {
  if (!props.assembleId) return;
  state.loader = true;

  // Получаем Комплектацию
  const assembly = await assebleStore.fetchAssembleById(props.assembleId);

  // Проверяем существуют ли
  if (!assembly) {
    showMessage('', 'Сборка не найдена', 'i');
    return unmountClose();
  }

  // Устанавливаем сборку в state
  state.assembly = assembly;
  // Устанавливаем изделие из сборки
  setIzd();

  await setComplectations(assembly);

  state.loader = false;
};

const reset = (): void => {
  state.assembly = null;
  state.izd = null;
  resetComplectations();
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      await init();
    } else {
      state.loader = false;
      reset();
    }
  }
);
</script>

<style scoped>
.modal-deficit-for-object__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-deficit-for-object__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
}

button.modal-deficit-for-object__button {
  gap: 10px;
}

.modal-deficit-for-object__button_full {
  align-self: flex-start;
}

:deep(button.modal-deficit-for-object__button span) {
  display: flex;
}
</style>
