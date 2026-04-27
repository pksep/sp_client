<template>
  <ModalRight
    class="modal-history-action"
    width="760px"
    :data-testid="props.dataTestid"
    :open="props.open"
    @unmount-close="handleClose"
  >
    <template #title> История изменений </template>

    <template #default>
      <div
        ref="modalHistoryActionContent"
        class="modal-history-action__content"
      >
        <div
          v-if="typeof props.name === 'string'"
          class="modal-history-action__information"
        >
          <span class="modal-history-action__information-title">
            {{ props.name }}
          </span>
        </div>
        <div
          v-for="(name, inx) of props.name"
          v-else-if="Boolean(props.name)"
          :key="name.key"
          class="modal-history-action__information"
          :data-testid="`${props.dataTestid}-Information${inx}`"
        >
          <span
            class="modal-history-action__information-title"
            :data-testid="`${props.dataTestid}-Information-Title${inx}`"
          >
            {{ name.key }}
          </span>
          <span
            class="modal-history-action__information-text"
            :data-testid="`${props.dataTestid}-Information-Text${inx}`"
          >
            {{ name.value }}
          </span>
        </div>

        <YTable
          v-if="getActions.length"
          class="table-yui-kit"
          :data-testid="`${props.dataTestid}-Table`"
        >
          <template #head>
            <YHeadTableRow
              class="modal-history-action__head-row"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
              <YTableTh
                class="modal-history-action__th modal-history-action__th_date"
                width="185"
                :data-testid="`${props.dataTestid}-Thead-Date`"
              >
                Дата
              </YTableTh>

              <YTableTh
                class="modal-history-action__th modal-history-action__th_user"
                width="210"
                :data-testid="`${props.dataTestid}-Thead-User`"
              >
                Пользователь
              </YTableTh>

              <YTableTh
                class="modal-history-action__th modal-history-action__th_job"
                width="303"
                :data-testid="`${props.dataTestid}-Thead-Action`"
              >
                Действие
              </YTableTh>
            </YHeadTableRow>
          </template>

          <template #body>
            <YTableRow
              v-for="action in getActions"
              :key="action.id"
              class="modal-history-action__row"
              :data-testid="`${props.dataTestid}-Tbody-TableRow${action.id}`"
            >
              <YTableTd class="modal-history-action__td">
                {{ parseDateHandle(action.createdAt) }}
              </YTableTd>

              <YTableTd class="modal-history-action__td">
                {{ action?.user?.login }}
              </YTableTd>

              <YTableTd class="modal-history-action__td">
                <template
                  v-for="(text, idx) in action.parsedActionsText"
                  :key="idx"
                >
                  <div v-html="text" class="modal-history-action__text" />

                  <template v-if="idx !== action.parsedActionsText.length - 1"
                    >, <br
                  /></template>
                </template>
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>

        <p v-else>Нет сохраненных действий пользователей</p>

        <MiniLoader v-if="state.loader" />

        <ModalCompany
          v-if="state.isShowCompanyModal"
          :id="state.selectedEntityId"
          view-only
          @close="unmountCloseModal"
        />

        <ModalOpenFile
          :open="state.isShowFileModal"
          :parametrs="state.selectedFile"
          @unmount="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedEntityId"
          :open="state.isShowDetalModal"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedEntityId"
          :open="state.isShowProductModal"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedEntityId"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalMaterialInformation
          :id="state.selectedEntityId"
          :open="state.isShowMaterialModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalInventary
          :id="state.selectedEntityId"
          :open="state.isShowInventaryModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalEquipment
          :id="state.selectedEntityId"
          :open="state.isShowEquipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalInstrumentInformation
          :id="state.selectedEntityId"
          :open="state.isShowInstrumentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalUpComing
          :open="state.isShowWaybillModal"
          :waybill-id="state.selectedEntityId"
          @unmount-close="unmountCloseModal"
        />
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Склад => заказано у поставщиков => создать заказ => поставщик
 * [DiscoveryConditions]:
 * Кликнул на "добавить заказ" => "поставщик"
 */

import { computed, onMounted, reactive, useTemplateRef, watch } from 'vue';
import { useActionsStore } from '@/stores/actions';
import {
  ActionEntityTypes,
  ActionWithParsedTextType,
  IActionKeyItem,
  IActionText,
  ModelDocuments,
  parseDate
} from '@pksep/zod-shared';
import type { IModalHistoryActionProps } from './interfaces/interfaces.ts';
import ModalRight from '@/UI/ModalRight.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import { useFilesStore } from '@/stores/documents.js';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import { showMessage } from '@/utils';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalEquipment from '@/components/Equipment/ModalInformation.vue';
import ModalInventary from '@/components/Inventary/ModalInformation.vue';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation.vue';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing.vue';

const handleClose = () => {
  closeModal();
};

const actionsStore = useActionsStore();
const fileStore = useFilesStore();

const props = withDefaults(defineProps<IModalHistoryActionProps>(), {
  dataTestid: 'ModalHistoryAction'
});
const emits = defineEmits<IYModalEmit>();

const getActions = computed(() => actionsStore.getActions);

const state = reactive<{
  openModal: boolean;
  loader: boolean;
  offset: number;
  isScrolling: boolean;
  isShowCompanyModal: boolean;
  isShowFileModal: boolean;
  isShowDetalModal: boolean;
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowMaterialModal: boolean;
  isShowInventaryModal: boolean;
  isShowEquipmentModal: boolean;
  isShowInstrumentModal: boolean;
  isShowWaybillModal: boolean;
  selectedEntityId: number | null;
  selectedFile: ModelDocuments | null;
  keyModal: number;
}>({
  openModal: false,
  loader: false,
  offset: 0,
  isScrolling: false,
  isShowCompanyModal: false,
  isShowFileModal: false,
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowMaterialModal: false,
  isShowInventaryModal: false,
  isShowEquipmentModal: false,
  isShowInstrumentModal: false,
  isShowWaybillModal: false,
  selectedEntityId: null,
  selectedFile: null,
  keyModal: 0
});

const contentRef = useTemplateRef('modalHistoryActionContent');

const unmountCloseModal = (): void => {
  state.isShowCompanyModal = false;
  state.isShowFileModal = false;
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.isShowCbedModal = false;
  state.isShowMaterialModal = false;
  state.isShowInventaryModal = false;
  state.isShowEquipmentModal = false;
  state.isShowInstrumentModal = false;
  state.isShowWaybillModal = false;
  state.selectedEntityId = null;
  state.selectedFile = null;
};

const fetchActions = async () => {
  try {
    state.loader = true;
    await actionsStore.fetchActionsByObject({
      typeObject: props.type,
      idObject: props.entityId,
      offset: state.offset
    });

    setEventOnMarks();

    state.loader = false;
  } catch (err) {
    console.error(err);
  }
};

const openCompanyModal = (id: number): void => {
  state.selectedEntityId = id;
  state.isShowCompanyModal = true;
  state.keyModal++;
};

const openFileModal = async (id: number): Promise<void> => {
  const document = await fileStore.fetchFileById(id);
  state.selectedFile = document;
  state.isShowFileModal = true;
  state.keyModal++;
};

const openDetalModal = (id: number): void => {
  state.isShowDetalModal = true;
  state.selectedEntityId = id;
};

const openProductModal = (id: number): void => {
  state.isShowProductModal = true;
  state.selectedEntityId = id;
};

const openCbedModal = (id: number): void => {
  state.isShowCbedModal = true;
  state.selectedEntityId = id;
};

const openMaterialModal = (id: number): void => {
  state.isShowMaterialModal = true;
  state.selectedEntityId = id;
};

const openInventaryModal = (id: number): void => {
  state.isShowInventaryModal = true;
  state.selectedEntityId = id;
};

const openEquipmentModal = (id: number): void => {
  state.isShowEquipmentModal = true;
  state.selectedEntityId = id;
};

const openInstrumentModal = (id: number): void => {
  state.isShowInstrumentModal = true;
  state.selectedEntityId = id;
};

const openWaybillModal = (id: number): void => {
  state.isShowWaybillModal = true;
  state.selectedEntityId = id;
};

const setEventOnMarks = (): void => {
  if (!contentRef.value) return;

  // Получаем все марки в модальном окне
  const marks = contentRef.value.querySelectorAll('mark');
  // Получаем все замещенные ключи
  const keys = getKeysArray(getActions.value);

  marks.forEach(mark => {
    // находим ключ для марки
    const key = mark.dataset.key;

    // Находим объект ключа марки
    const keyItem = keys.find(item => item.key === key);
    if (!keyItem) return;

    const setLinkClass = (): void => {
      mark.classList.add('link');
    };

    const openModalDecorator = <T extends (id: number) => void>(
      calle: T
    ): void => {
      mark.addEventListener('click', () => {
        calle(keyItem.entityId);
      });
      setLinkClass();
    };

    // в заваисимости от типа сущности устанавливаем обработчик открытия модального окна
    switch (keyItem.entityType) {
      case ActionEntityTypes.company:
        openModalDecorator(openCompanyModal);
        break;

      case ActionEntityTypes.document:
        openModalDecorator(openFileModal);
        break;

      case ActionEntityTypes.detal:
        openModalDecorator(openDetalModal);
        break;

      case ActionEntityTypes.product:
        openModalDecorator(openProductModal);
        break;

      case ActionEntityTypes.cbed:
        openModalDecorator(openCbedModal);
        break;

      case ActionEntityTypes.material:
        openModalDecorator(openMaterialModal);
        break;

      case ActionEntityTypes.inventary:
        openModalDecorator(openInventaryModal);
        break;

      case ActionEntityTypes.equipment:
        openModalDecorator(openEquipmentModal);
        break;

      case ActionEntityTypes.instrument:
        openModalDecorator(openInstrumentModal);
        break;

      case ActionEntityTypes.waybill:
        openModalDecorator(openWaybillModal);
        break;

      default:
        mark.addEventListener('click', () => {
          showMessage('', 'Невозможно открыть модальное окно', 'i');
        });
        break;
    }
  });
};

/**
 * Получаем массив ключей, связанных с сущностнями
 * @param actions
 */
const getKeysArray = (
  actions: (ActionWithParsedTextType & { action: IActionText[] })[]
): IActionKeyItem[] => {
  return (
    actions
      // Фильтруем действия, где есть ключ
      .filter(action => {
        let isKeyExist = false;
        action.action.forEach(item => {
          if (!isKeyExist) {
            isKeyExist = item.keys?.length !== 0;
          }
        });

        return isKeyExist;
      })
      //  приводим массив к плоскому состоянию
      .flatMap(action => {
        return action.action.map(item => item.keys);
      })
      .flat()
  );
};

const closeModal = () => {
  emits('unmount-close');
};

const parseDateHandle = str => {
  return str && parseDate(new Date(str));
};

watch(
  () => props.open,
  async () => {
    if (!props.entityId) {
      return closeModal();
    }
    if (props.open) {
      actionsStore.clearAllActions();
      await fetchActions();

      state.openModal = true;
    }
  }
);

onMounted(async () => {
  if (props.open === undefined) {
    if (!props.entityId) return;

    actionsStore.clearAllActions();
    await fetchActions();

    state.openModal = true;
  }
});
</script>

<style scoped>
table.table-yui-kit {
  margin: 0;
  border: 0;
  width: 100%;
}

.modal-history-action__information-title {
  color: var(--primary-color);
}

.modal-history-action__information {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 15px;
  margin-bottom: 15px;

  & span {
    font-size: 18px;
  }
}

tr.table-yui-kit__tr {
  & th.table-yui-kit__th {
    padding-block: 10px;
  }
  & td.table-yui-kit__td {
    text-align: left;
  }
}

tbody tr.table-yui-kit__tr:first-child {
  & td.table-yui-kit__td {
    padding-block: 11px;
  }
}

:deep(.table-yui-kit__td p) {
  margin: 0;
}

.modal-history-action__text {
  display: inline-block;
}
</style>
