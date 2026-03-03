<template>
  <WaybillTemplateModal
    v-bind="props"
    id="modal-up-coming"
    class="modal-up-coming"
    width="1255px"
    is-edit
    :description="state.description"
    :documents="state.documents"
    @unmount-close="unmountClose"
    @unmount-description="unmountDescription"
    @unmount-documents="unmountDocuments"
  >
    <template #title> Накладная {{ state.waybill?.name }} </template>

    <template #default>
      <div
        id="modal-up-coming__content"
        class="modal-up-coming__main"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <p
          class="modal-up-coming__provider-label"
          :data-testid="`${props.dataTestid}-Content-ProviderLabel`"
        >
          <span
            class="modal-up-coming__provider-title"
            :data-testid="`${props.dataTestid}-Content-ProviderLabel-ProviderTitle`"
          >
            Поставщик:
          </span>

          <span
            class="modal-up-coming__provider"
            :data-testid="`${props.dataTestid}-Content-ProviderLabel-Provider`"
          >
            {{ providerLabel }}
          </span>
        </p>

        <div
          class="modal-up-coming__block"
          :data-testid="`${props.dataTestid}-Content-Block`"
        >
          <div
            v-if="state.waybill?.id"
            class="modal-up-coming__block"
            :data-testid="`${props.dataTestid}-Content-Block-Block`"
          >
            <div
              class="modal-up-coming__block-title"
              :data-testid="`${props.dataTestid}-Content-Block-Block-Title`"
            >
              Выбранные позиции
            </div>

            <UpComingTable
              class="modal-up-coming__table"
              :data-testid="`${props.dataTestid}-Content-Block-Block-Table`"
              :items="state.waybill?.waybill_product || []"
              :type="state.waybill?.type_сoming"
            />
          </div>
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-up-coming__buttons"
        :data-testid="`${props.dataTestid}-Bottom`"
      >
        <div
          class="modal-up-coming__buttons-block"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsBlockLeft`"
        ></div>

        <div
          class="modal-up-coming__buttons-block"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsBlockCenter`"
        >
          <YButton
            class="modal-up-coming__button"
            type="outline"
            :data-testid="`${props.dataTestid}-Bottom-ButtonsBlockCenter-Cancel`"
            @click="unmountClose"
          >
            Отменить
          </YButton>

          <YButton
            class="modal-up-coming__button"
            :data-testid="`${props.dataTestid}-Bottom-ButtonsBlockCenter-Save`"
            @click="handleSave"
          >
            Сохранить
          </YButton>
        </div>

        <div
          class="modal-up-coming__buttons-block"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsBlockRight`"
        >
          <YButton
            class="modal-up-coming__button modal-up-coming__button_printer"
            type="outline"
            disabled
            :data-testid="`${props.dataTestid}-Bottom-ButtonsBlockRight-Print`"
            @click="handlePrint"
          >
            <template #left-icon>
              <YIcon
                class="modal-up-coming__icon"
                height="16"
                name="printer"
                width="16"
                :data-testid="`${props.dataTestid}-Bottom-ButtonsBlockRight-Print-Icon`"
              />
            </template>

            <template #default> Печать </template>
          </YButton>
        </div>
      </div>
    </template>
  </WaybillTemplateModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства
 * [DiscoveryConditions]:
 *  Двойной клик на строку накладной
 */

import { computed, reactive, toRaw, watch } from 'vue';
import {
  IModalUpComingEmit,
  IModalUpComingProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { useWaybillsStore } from '@/stores/waybills';
import UpComingTable from '@/components/Sclad/ComingToSclad/UpComingTable.vue';
import {
  ModelDocuments,
  ModelWaybill,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import { isEqual } from 'lodash';
import { showMessage } from '@/utils';
import WaybillTemplateModal from '@/components/Sclad/ComingToSclad/WaybillTemplateModal.vue';
import { printFromHtml } from '@/utils/print/print-from-html';
import { TPrinterChangesStyles } from '@/utils/print/interface';

const waybillsStore = useWaybillsStore();

const props = withDefaults(defineProps<IModalUpComingProps>(), {
  dataTestid: 'modal-up-coming'
});
const emit = defineEmits<IModalUpComingEmit>();

const providerLabel = computed(() => {
  if (state.waybill?.type_сoming !== WaybilTypeComingEnums.provider) {
    return state.waybill?.type_сoming;
  } else {
    return state.waybill?.company?.name || '';
  }
});

const state = reactive<{
  docFiles: number[];
  oldDocuments: ModelDocuments[];
  documents: ModelDocuments[];
  waybill: ModelWaybill | null;
  description: string;
  loader: boolean;
}>({
  docFiles: [],
  oldDocuments: [],
  documents: [],

  waybill: null,

  description: '',

  loader: false
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountDescription = (value: string): void => {
  state.description = value;
};

const unmountDocuments = (documents: ModelDocuments[]): void => {
  state.documents = documents;
};

/**
 * Вызывает печать открытого элемента
 */
const handlePrint = (): void => {
  // назначаем ширину столбцов в процентном соотношение
  const changesStyles: TPrinterChangesStyles = {
    '.up-coming-table__th_designation': {
      width: '14%'
    },
    '.up-coming-table__th_count': {
      width: '9%'
    },
    '.up-coming-table__row_total': {
      position: 'static'
    }
  };

  switch (state.waybill?.type_сoming) {
    // Стили для таблицы поставщиков
    case WaybilTypeComingEnums.provider:
      changesStyles['.up-coming-table__th_type'] = {
        width: '10%'
      };

      changesStyles['.up-coming-table__th_ez'] = {
        width: '10%'
      };

      changesStyles['.up-coming-table__th_sum'] = {
        width: '9%'
      };

      changesStyles['.up-coming-table__th_note'] = {
        width: '24%'
      };

      changesStyles['.up-coming-table__th_name'] = {
        width: '24%'
      };

      break;

    // стили для таблицы сборок
    case WaybilTypeComingEnums.cbed:
      changesStyles['.up-coming-table__th_type'] = {
        width: '6%'
      };

      changesStyles['.up-coming-table__th_name'] = {
        width: '71%'
      };
      break;

    // стили для таблицы металлообработки
    default:
      changesStyles['.up-coming-table__th_name'] = {
        width: '77%'
      };
      break;
  }

  printFromHtml('#waybill-template-modal__content', {
    changesStyles
  });
};

/**
 * Обрабатывает событие сохранения
 */
const handleSave = async (): Promise<void> => {
  state.loader = true;
  const resWaybill = await updateWaybill();
  state.loader = false;

  showResMessage(resWaybill);

  emit('unmount-close');
};

const showResMessage = (waybill: null | void): void => {
  let error = '';

  if (waybill === null) {
    error = 'Ошибка сохраения накладной';
  }

  if (error) {
    showMessage('', error, 'e');
    return;
  }

  showMessage('', 'Накладная обновлена', 's');
};

/**
 * Обновляет накладную
 * в частности описание
 */
const updateWaybill = async (): Promise<void | null> => {
  let documentsIds: number[] | undefined = undefined;

  if (!isEqual(state.oldDocuments, state.documents))
    documentsIds = state.documents.map(document => document.id);

  const res = await waybillsStore.fetchUpdateWaybill({
    waybillId: state.waybill.id,
    description: state.description,
    documentsIds
  });

  emit('unmount-save', res);

  if (res === null) return null;
};

/**
 * Старая функция
 */
const editVariable = (): void => {
  state.description = state.waybill?.description;
};

/**
 * Инициализирует накладную из props
 */
const initOrder = async (): Promise<void> => {
  if (props.order) state.waybill = props.order;
  else if (props.waybillId) {
    const waybill = await waybillsStore.fetchWaybillById(props.waybillId);
    state.loader = false;

    state.waybill = waybill;
  }

  if (state.waybill) {
    // клонируем документы, чтобы не было ошибок из-за связей
    state.documents = structuredClone(toRaw(state.waybill.documents));
    state.oldDocuments = structuredClone(toRaw(state.waybill.documents));
  }

  editVariable();
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      state.loader = true;

      if (!props.order || !props.waybillId) {
        state.loader = false;
      }

      await initOrder();

      state.loader = false;
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.modal-up-coming__block,
.modal-up-coming__main {
  display: flex;
  flex-direction: column;
}

.modal-up-coming__main {
  gap: 15px;
}

.modal-up-coming__provider-label {
  margin: 0;
  display: flex;
  gap: 10px;

  color: var(--primary-color);
  font-size: 18px;
}

.modal-up-coming__provider {
  color: var(--tooltip-background-color);
}

.modal-up-coming__block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.modal-up-coming__content-wrapper {
  padding: 15px;
  border-radius: 5px;
  background-color: var(--background-light-color);
  --background-attachment: var(--background-light-color);
}

:deep(.modal-up-coming__content-wrapper label.dnd-yui-kit__label) {
  --background: var(--white);
}

.modal-up-coming__block-title {
  font-size: 18px;
  color: var(--text-color);
}

.modal-up-coming__table {
  max-height: 500px;
}

.modal-up-coming__buttons,
.modal-up-coming__buttons-block {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.modal-up-coming__buttons-block {
  flex: 1 1 0;
}

.modal-up-coming__buttons-block:last-child {
  justify-content: flex-end;
}

button.modal-up-coming__button {
  gap: 10px;
  padding: 15.5px 13px;
}

.modal-up-coming__row {
  display: flex;
  gap: 15px;
}

.modal-up-coming__row > * {
  width: 510px;
}
</style>
