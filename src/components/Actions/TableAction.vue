<template>
  <div class="table-action">
    <YTableNew
      class="table-action__table"
      is-show-vertical-scroll
      :data-testid="`TableAction-${state.id}`"
      @unmount-scroll="unmountScroll"
    >
      <template #head>
        <YHeadTableRowNew
          class="table-action__head-row"
          :data-testid="`TableAction-${state.id}-head-row`"
        >
          <YTableTh
            class="table-action__th table-action__cell"
            :data-testid="`TableAction-${state.id}-th-1`"
          />

          <YTableTh
            class="table-action__th table-action__cell"
            :data-testid="`TableAction-${state.id}-th-2`"
          >
            Дата и время
          </YTableTh>

          <YTableTh
            class="table-action__th table-action__cell"
            :data-testid="`TableAction-${state.id}-th-1`"
          >
            Инициатор
          </YTableTh>

          <YTableTh
            class="table-action__th table-action__cell"
            :data-testid="`TableAction-${state.id}-th-1`"
          >
            Тип объекта
          </YTableTh>

          <YTableTh
            class="table-action__th table-action__cell"
            :data-testid="`TableAction-${state.id}-th-1`"
          >
            Действие
          </YTableTh>
        </YHeadTableRowNew>
      </template>

      <template #body>
        <YTableRowNew
          v-for="(action, idx) in actions"
          :key="action.id"
          class="table-action__row"
          :data-testid="`TableAction-${state.id}-row-${idx}`"
        >
          <YTableTd
            class="table-action__td table-action__cell"
            :data-testid="`TableAction-${state.id}-row-${idx}-cell-1`"
            @click="openPopover(action.id)"
            @click.stop
          >
            <YPopover
              class="table-action__popover"
              tooltip="Документы"
              :data-testid="`TableAction-${state.id}-row-${idx}-cell-1-tooltip-popover`"
              :is-show="state.openPopover[action.id]"
              :options="getPopoverOptions(action)"
              :tooltip-position="idx ? 'top-left' : 'bottom-left'"
              @close="() => (state.openPopover[action.id] = false)"
            />
          </YTableTd>

          <YTableTd
            class="table-action__td table-action__cell"
            :data-testid="`TableAction-${state.id}-row-${idx}-cell-2`"
          >
            {{ getLocalDateAndTime(action.createdAt) }}
          </YTableTd>

          <YTableTd
            class="table-action__td table-action__cell"
            :data-testid="`TableAction-${state.id}-row-${idx}-cell-3`"
            >{{ action?.user?.login }}</YTableTd
          >

          <YTableTd
            class="table-action__td table-action__cell"
            :data-testid="`TableAction-${state.id}-row-${idx}-cell-4`"
          >
            {{ $tt('entityNames', action?.type_object) }}
          </YTableTd>

          <YTableTd
            class="table-action__td table-action__cell"
            :data-testid="`TableAction-${state.id}-row-${idx}-cell-5`"
          >
            <div v-html="parseActionsHtml(action?.parsedActionsText)" />
          </YTableTd>
        </YTableRowNew>

        <Teleport to="body">
          <ModalOpenFile
            :open="state.isShowFileModal"
            :parametrs="state.parametrs"
            @unmount="unmountCloseModal"
          />

          <ModalChain
            :action-id="state.selectedActionId"
            :open="state.openActionChain"
            @unmount="closeChainModal"
          />

          <ModalCbed
            :id="state.entityId"
            :open="state.isShowCbedModal"
            @unmount="unmountCloseModal"
          />
          <ModalDetal
            v-if="state.modalDetalKey"
            :id="state.entityId"
            :key="state.modalDetalKey"
            @unmount="unmountCloseModal"
          />

          <ModalProduct
            :id="state.entityId"
            :open="state.isShowProductModal"
            @unmount="unmountCloseModal"
          />

          <ModalTechProcess
            :open="state.isShowTechProcessModal"
            :tech-process-id="state.entityId"
            @close="unmountCloseModal"
          />

          <ModalShipments
            v-if="state.modalShipmentKey"
            :id-shipments="state.entityId"
            :open="Boolean(state.modalShipmentKey)"
            @unmount-close="unmountCloseModal"
          />

          <ModalUpComing
            :open="state.isShowWaybillModal"
            :waybill-id="state.entityId"
            @unmount-close="unmountCloseModal"
          />

          <ModalShComlitUpdate
            :complit-id="state.entityId"
            :open="state.isShowShComplitModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalMark
            :is-hide-complet="true"
            :markId="state.entityId"
            :open="state.isShowMarkModal"
            :update="true"
            @close="unmountCloseModal"
          />
        </Teleport>
      </template>
    </YTableNew>
  </div>
</template>

<script setup lang="ts">
import {
  ITableActionEmits,
  ITableActionProps
} from '@/components/Actions/interfaces/interfaces';
import { reactive, useId } from 'vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import {
  ActionEntityTypes,
  ModelActions,
  openInNewTab
} from '@pksep/zod-shared';
import ModalChain from './ModalChain.vue';
import { random } from 'lodash';
import ModalCbed from '../CbEd/ModalCbed.vue';
import ModalDetal from '../BaseDetal/ModalDetal.vue';
import ModalProduct from '../BaseProduct/ModalProduct.vue';
import ModalTechProcess from '../BaseDetal/ModalTechProcess.vue';
import ModalShipments from '../IssueShipment/ModalShipments.vue';
import ModalUpComing from '../Sclad/ComingToSclad/ModalUpComing.vue';
import ModalMark from '../Sclad/ModalMark.vue';
import { useRouter } from 'vue-router';
import ModalShComlitUpdate from '@/components/Sclad/IssueToPull/ModalShComlitUpdate.vue';

defineOptions({
  name: 'TableAction'
});
defineProps<ITableActionProps>();
const emit = defineEmits<ITableActionEmits>();

const router = useRouter();

const state = reactive<{
  id: string;
  parametrs: any;
  selectedActionId: number | null;
  modalDetalKey: number | null;
  modalShipmentKey: number | null;
  entityId: null | number;
  modelWithModals: Set<string>;
  isShowShComplitModal: boolean;
  isShowWaybillModal: boolean;
  openActionChain: boolean;
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowFileModal: boolean;
  isShowMarkModal: boolean;
  isShowTechProcessModal: boolean;
  openPopover: {
    [key: number]: boolean;
  };
}>({
  entityId: null,
  selectedActionId: null,
  openActionChain: false,
  id: useId(),
  modelWithModals: new Set(
    Array.from([
      ActionEntityTypes.detal,
      ActionEntityTypes.cbed,
      ActionEntityTypes.product,
      ActionEntityTypes.material,
      ActionEntityTypes.instrument,
      ActionEntityTypes.inventary,
      ActionEntityTypes.equipment,
      ActionEntityTypes.tech_process,
      ActionEntityTypes.shipment,
      ActionEntityTypes.waybill,
      ActionEntityTypes.shcomplit,
      ActionEntityTypes.mark,
      ActionEntityTypes.rack
    ])
  ),
  parametrs: null,
  modalDetalKey: null,
  modalShipmentKey: null,
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowShComplitModal: false,
  isShowWaybillModal: false,
  isShowFileModal: false,
  isShowMarkModal: false,
  isShowTechProcessModal: false,
  openPopover: {}
});

const unmountCloseModal = (): void => {
  state.modalDetalKey = null;
  state.modalShipmentKey = null;
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.entityId = null;
  state.isShowShComplitModal = false;
  state.isShowWaybillModal = false;
  state.isShowFileModal = false;
  state.isShowMarkModal = false;
  state.isShowTechProcessModal = false;
};

const closeChainModal = () => {
  state.selectedActionId = null;
  state.openActionChain = false;
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const checkModalType = item => {
  switch (item.type_object) {
    case ActionEntityTypes.detal:
      state.modalDetalKey = random(1, 999);
      state.entityId = item.detal_id;
      break;
    case ActionEntityTypes.cbed:
      state.isShowCbedModal = true;
      state.entityId = item.cbed_id;
      break;
    case ActionEntityTypes.product:
      state.isShowProductModal = true;
      state.entityId = item.product_id;
      break;
    case ActionEntityTypes.material:
      {
        const route = router.resolve({
          name: 'material-edit',
          params: { id: item.material_id, copy: 'false' }
        });
        openInNewTab(route.fullPath);
      }
      break;
    case ActionEntityTypes.instrument:
      {
        if (!item.instrument_id) {
          showMessage('', 'Нет возможности открыть', 'i');
          return;
        }

        const route = router.resolve({
          name: 'instrument-edit',
          params: { copy: 'false', id: item.instrument_id }
        });
        openInNewTab(route.fullPath);
      }
      break;
    case ActionEntityTypes.inventary:
      {
        const route = router.resolve({
          name: 'inventary-edit',
          params: { id: item.inventary_id, copy: 'false' }
        });
        openInNewTab(route.fullPath);
      }
      break;
    case ActionEntityTypes.equipment:
      {
        const route = router.resolve({
          name: 'equipment-edit',
          params: { id: item.equipment_id, copy: 'false' }
        });
        openInNewTab(route.fullPath);
      }
      break;
    case ActionEntityTypes.document:
      state.entityId = item.document_id;
      break;
    case ActionEntityTypes.tech_process:
      state.entityId = item.tech_process_id;
      state.isShowTechProcessModal = true;
      break;
    case ActionEntityTypes.shipment:
      state.modalShipmentKey = random(1, 999);
      state.entityId = item.shipment_id;
      break;
    case ActionEntityTypes.waybill:
      state.isShowWaybillModal = true;
      state.entityId = item.waybill_id;
      break;
    case ActionEntityTypes.shcomplit:
      state.entityId = item.shcomplit_id;
      state.isShowShComplitModal = true;
      break;
    case ActionEntityTypes.mark:
      state.isShowMarkModal = true;
      state.entityId = item.mark_id;
      break;
    case ActionEntityTypes.rack:
      {
        const route = router.resolve({
          name: 'rack-edit',
          params: { id: item.rack_id }
        });
        openInNewTab(route.fullPath);
      }
      break;
    default:
      additionalNotAvailiable();
      break;
  }
};

const additionalNotAvailiable = () => {
  showMessage('', 'Дополнительная информация недоступна', 'w');
};

const getPopoverOptions = (action: ModelActions) => {
  const options = [];
  if (action?.document_id) {
    options.push({
      value: 'Документы',
      function: () => {
        if (action.document_id) {
          state.parametrs = { id: action.document_id };
          state.isShowFileModal = true;
        } else {
          showMessage('', 'Документ не существует', 'w');
        }
      }
    });
  }

  if (action?.id) {
    options.push({
      value: 'Цепочка событий',
      function: () => {
        state.selectedActionId = action?.id;
        state.openActionChain = true;
      }
    });

    if (state.modelWithModals.has(action.type_object))
      options.push({
        value: 'Дополнительная информация',
        function: () => {
          checkModalType(action);
        }
      });
  }

  return options;
};

const parseActionsHtml = (actions?: string[] | null): string => {
  if (!actions || !actions.length) {
    return '';
  }

  return actions.join(',<br>');
};
</script>

<style scoped>
.table-action {
  padding: 15px 6px 15px 15px;
  border-radius: 5px;
  color: #181818;
  background-color: white;
  align-self: flex-start;
}

.table-action__table {
  height: var(--table-action-height, 80vh);
}

.table-action__th {
  --th-vertical-padding: 25.5px;
  --th-horizontal-padding: 0px;
}
:deep(.table-action__th.table-th) {
  line-height: 100%;
}

.table-action__th:first-child {
  --th-horizontal-padding: 0px;
  --th-vertical-padding: 0px;
}

.table-action__cell {
  word-wrap: break-word;
}

.table-action__cell:first-child {
  width: 28px;
  min-width: 28px;
}

.table-action__cell:nth-child(2) {
  min-width: 160px;
  width: 14.5%;
}

.table-action__cell:nth-child(3) {
  min-width: 130px;
  width: 18.8%;
}

.table-action__cell:nth-child(4) {
  min-width: 150px;
  width: 24.6%;
}

.table-action__cell:nth-child(5) {
  min-width: 220px;
  width: calc(42.1% - 28px);
}

.table-action__row {
  min-height: 40px;
}

.table-action__td:first-child {
  --td-vertical-padding: 0px;
  --td-horizontal-padding: 0px;
}

.table-action__tools-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.table-action__td .table-action__tooltip {
  --tooltip-hint-gap: 20px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.table-action__popover {
  margin: 0 6px;
}

:deep(.tooltip-yui-kit__hint_top-left) {
  transform: translate(-7.5%);
}

:deep(.table-action__tooltip:has(.active-yui-kit) .tooltip-yui-kit__hint) {
  visibility: hidden;
}
</style>
