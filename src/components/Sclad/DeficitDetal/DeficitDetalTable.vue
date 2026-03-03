<template>
  <YTableNew class="deficit-detal-table" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRowNew
        class="deficit-detal-table__head-row"
        data-testid="DeficitIzdTable-HeadRow"
      >
        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_checkbox"
          data-testid="DeficitIzdTable-HeadRow-TotalCheckbox"
        >
          <div
            class="deficit-detal-table__wrapper"
            data-testid="DeficitIzdTable-HeadRow-TotalCheckbox-Wrapper"
          >
            <YCheckbox
              v-model="state.isAllSelect"
              class="deficit-detal-table__checkbox"
              data-testid="DeficitIzdTable-HeadRow-TotalCheckbox-Wrapper-Checkbox"
              size="small"
              @change="handleChangeAllSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_popover"
          data-testid="DeficitIzdTable-HeadRow-Actions"
        />

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_number"
          data-testid="DeficitIzdTable-HeadRow-Number"
        >
          №
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_designation"
          data-testid="DeficitIzdTable-HeadRow-Designation"
        >
          {{ $t('deficit.detal.table.headers.designation') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_name"
          data-testid="DeficitIzdTable-HeadRow-Name"
        >
          {{ $t('deficit.detal.table.headers.name') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_urgency"
          data-testid="DeficitIzdTable-HeadRow-DateUrgency"
        >
          {{ $t('deficit.detal.table.headers.dateUrgency') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_plane"
          data-testid="DeficitIzdTable-HeadRow-datePlane"
        >
          {{ $t('deficit.detal.table.headers.datePlane') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_deficit"
          data-testid="DeficitIzdTable-HeadRow-Deficit"
        >
          {{ $t('deficit.detal.table.headers.deficit') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_demand"
          data-testid="DeficitIzdTable-HeadRow-OrderDemand"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-OrderDemand-Tooltip"
            position="top-left"
            :hint="$t('deficit.detal.table.tooltip.orderDemand')"
          >
            {{ $t('deficit.detal.table.headers.orderDemand') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_balance"
          data-testid="DeficitIzdTable-HeadRow-Balance"
        >
          {{ $t('deficit.detal.table.headers.balance') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_into-account-cbed-and-product"
          data-testid="DeficitIzdTable-HeadRow-takingIntoAccountCbedAndProduct"
        >
          {{
            $t('deficit.detal.table.headers.takingIntoAccountCbedAndProduct')
          }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_status"
          data-testid="DeficitIzdTable-HeadRow-Status"
        >
          {{ $t('deficit.detal.table.headers.status') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_min-balance"
          data-testid="DeficitIzdTable-HeadRow-MinBalance"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-MinBalance-Tooltip"
            position="top-left"
            :hint="$t('deficit.detal.table.tooltip.minBalance')"
          >
            {{ $t('deficit.detal.table.headers.minBalance') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_reccomendend-balance"
          data-testid="DeficitIzdTable-HeadRow-ReccomendendBalance"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-recommendendBalance-Tooltip"
            position="top-left"
            :hint="$t('deficit.detal.table.tooltip.recommendedBalance')"
          >
            {{ $t('deficit.detal.table.headers.recommendedBalance') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_cnc"
          data-testid="DeficitIzdTable-HeadRow-CNC"
        >
          {{ $t('deficit.detal.table.headers.CNC') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_standart-time"
          data-testid="DeficitIzdTable-HeadRow-StandartTimePerUnit"
        >
          {{ $t('deficit.detal.table.headers.standartTimePerUnit') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_count"
          data-testid="DeficitIzdTable-HeadRow-Count"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-Count-Tooltip"
            position="top-left"
            :hint="$t('deficit.detal.table.tooltip.count')"
          >
            {{ $t('deficit.detal.table.headers.count') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_order-from-production"
          data-testid="DeficitIzdTable-HeadRow-OrderFromProduction"
        >
          {{ $t('deficit.detal.table.headers.orderFromProduction') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_deficit-taking-into-account"
          data-testid="DeficitIzdTable-HeadRow-deficitTakingIntoAccount"
        >
          {{ $t('deficit.detal.table.headers.deficitTakingIntoAccount') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_real-balance"
          data-testid="DeficitIzdTable-HeadRow-RealBalance"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-RealBalance-Tooltip"
            position="top-right"
            :hint="$t('deficit.detal.table.tooltip.realBalance')"
          >
            {{ $t('deficit.detal.table.headers.realBalance') }}
          </YTooltip>
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        v-model="state.seartchString"
        class="deficit-detal-table__search"
        data-testid="DeficitIzdTable-Search"
        show-history
        :placeholder="$t('deficit.detal.table.search.placeholder')"
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <YTableRowNew
        v-for="(detal, idx) in state.detals"
        :key="detal.id"
        class="deficit-detal-table__row"
        :data-testid="`DeficitIzdTable-Row-${detal.id}`"
        @mousedown="handleChangeSelectProduct(!detal.isSelected, detal)"
      >
        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-Checkbox-${detal.id}`"
        >
          <div
            class="deficit-detal-table__wrapper"
            data-testid="DeficitIzdTable-Row-Checkbox-Wrapper"
          >
            <YCheckbox
              v-model="detal.isSelected"
              class="deficit-detal-table__chekbox"
              data-testid="DeficitIzdTable-Row-Checkbox-Wrapper-Checkbox"
              size="small"
              @change="isSelect => handleChangeSelectProduct(isSelect, detal)"
              @mousedown.stop
            />
          </div>
        </YTableTd>

        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-Actions-${detal.id}`"
          @click.stop="togglePopover(detal.id, $event)"
          @mousedown.stop
        >
          <div class="deficit-detal-table__wrapper">
            <YPopover
              class="deficit-detal-table__popover"
              data-testid="DeficitIzdTable-Row-Actions-Popover"
              :is-show="statePopovers.popoverOpen[detal.id]"
              :options="detal.popover"
              :tooltip="$t('deficit.detal.table.tooltip.orderNote')"
              @click.stop="togglePopover(detal.id, $event)"
              @close="closePopover(detal.id)"
            />
          </div>
        </YTableTd>

        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-Number-${detal.id}`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-Designation-${detal.id}`"
        >
          {{ detal.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_link"
          :data-testid="`DeficitIzdTable-Row-Name-${detal.id}`"
          @click="handleClickOnName(detal.id)"
          @mousedown.stop
        >
          <TableNameCell
            class="deficit-detal-table__name"
            :attention="detal.attention"
            :description="detal.description"
            :discontinued="detal.discontinued"
          >
            {{ detal.name }}
          </TableNameCell>
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-DateUrgency-${detal.id}`"
        >
          {{ detal.dateUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-DateShipments-${detal.id}`"
        >
          {{ detal.datePlane }}
        </YTableTd>

        <!-- Дефицит -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :class="{ 'deficit-detal-table__td_deficit': detal.deficit < 0 }"
          :data-testid="`DeficitIzdTable-Row-Deficit-${detal.id}`"
        >
          {{ detal.deficit }}
        </YTableTd>

        <!-- Потребность по заказам покупателя -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center deficit-detal-table__td_link"
          :data-testid="`DeficitIzdTable-Row-Demand-${detal.id}`"
          @click="handleClickOnDemand(detal)"
          @mousedown.stop
        >
          <span
            class="deficit-detal-table__link"
            data-testid="DeficitIzdTable-Row-Demand-Link"
          >
            {{ detal.demand }}
          </span>
        </YTableTd>

        <!-- Остаток -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-Quantity-${detal.id}`"
        >
          {{ detal.quantity }}
        </YTableTd>

        <!-- С учетом прихода Сб. и Изд. -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-Quantity-${detal.id}`"
        >
          {{ detal.quantityWithCbedAndProduct }}
        </YTableTd>

        <!-- Статус -->
        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-Status-${detal.id}`"
        >
          <YBadges
            v-if="detal.status"
            class="deficit-detal-table__badges"
            disabled
            :data-testid="`DeficitIzdTable-Row-Status-Badges-${detal.id}`"
            :text="detal.status"
            :type="detal.statusType"
          />
        </YTableTd>

        <!-- Мин. остаток -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-MinBalance-${detal.id}`"
        >
          {{ detal.minRemaining }}
        </YTableTd>

        <!-- Рек. остаток -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-RecBalance-${detal.id}`"
        >
          {{ detal.recommendedRemaining }}
        </YTableTd>

        <!-- ЧПУ -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-CNC-${detal.id}`"
        >
          {{ $t(`deficit.detal.table.cnc.${detal.cnc}`) }}
        </YTableTd>

        <!-- Норма времени на одну единицу -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-Norm-${detal.id}`"
        >
          {{ detal.normalTime }}
        </YTableTd>

        <!-- СВОЕ -->
        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-MyQuantity-${detal.id}`"
        >
          <YInputNumber
            v-model="detal.myQuantity"
            class="deficit-detal-table__input minor"
            data-testid="DeficitIzdTable-Row-MyQuantity-Input"
            size="small"
            @mousedown.stop
            @update:modelValue="value => handleInputCount(detal, value)"
          />
        </YTableTd>

        <!-- Заказано на производстве -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-ProductionOrdered-${detal.id}`"
        >
          {{ detal.productionOrdered }}
        </YTableTd>

        <!-- Дефицит с учетом произв. -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :class="{
            'deficit-detal-table__td_deficit': detal.deficitTakeIntoAccount < 0
          }"
          :data-testid="`DeficitIzdTable-Row-DeficitTakeIntoAccount-${detal.id}`"
        >
          {{ detal.deficitTakeIntoAccount }}
        </YTableTd>

        <!-- Реальный остаток с учетом планируемых отгрузок и планируемого производства -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :class="{
            'deficit-detal-table__td_deficit': detal.realRemaining < 0
          }"
          :data-testid="`DeficitIzdTable-Row-RealBalance-${detal.id}`"
        >
          {{ detal.realRemaining }}
        </YTableTd>
      </YTableRowNew>

      <Teleport to="body">
        <ModalDescription
          :data-testid="`DeficitIzd-ModalDescription`"
          :open="state.showDescriptionModal"
          :parametrs="state.description"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.parametrsDetal"
          :data-testid="`DeficitDetal-ModalDetal${state.parametrsDetal}`"
          :open="state.isShowDetalModal"
          @unmount="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.idForSchipment"
          :acess="hasAcess"
          :data-testid="`DeficitDetal-ModalShipmentsToIzed`"
          :open="state.isShowShipmentOrderModal"
          :type="EntityTypes[EntityTypes.detal]"
          @unmount-change-stock-order-item="unmountChangeStockOrderItem"
          @unmount-close="unmountCloseModal"
          @unmount-delete-stock-order="unmountDeleteStockOrder"
          @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
        />

        <ModalTechProcess
          :data-testid="`DeficitDetal-ModalTechProcess${state.techProcessID}`"
          :documents="state.detalDocuments"
          :entity-id="state.selectIzd?.id"
          :entity-type="IzdType.detal"
          :open="state.isShowTechProcessModal"
          :tech-process-id="state.techProcessID"
          @unmount="unmountTechProcess"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectIzd?.id"
          :acess="hasAcess"
          :data-testid="`DeficitDetal-ModalTechProcess${state.selectIzd?.id}`"
          :open="state.isShowBelongin"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';
import {
  IDeficitDetalTableEmit,
  IDeficitDetalTableItem,
  IDeficitDetalTableItemWithAction,
  IDeficitDetalTableProps
} from '@/components/Sclad/DeficitDetal/interface/interface';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import useTransate from '@/extensions/use-translate';
import { useAuthStore } from '@/stores/auth';
import ModalDescription from '@/UI/ModalDescription.vue';
import { showMessage } from '@/utils';
import {
  EntityTypes,
  IzdType,
  ModelDetalDeficit,
  ModelDocuments,
  ModelStockOrder,
  ModelStockOrderItem
} from '@pksep/zod-shared';

import { computed, onMounted, onUnmounted, reactive, watch } from 'vue';
import { ITableItemPopoverOption } from '@/UI/interfaces/interfaces';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

defineOptions({
  name: 'DeficitIzdTable'
});

const { closePopover, togglePopover, state: statePopovers } = usePopover();
const authStore = useAuthStore();

const hasAcess = computed(() =>
  authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitDetal', true)
);

const props = defineProps<IDeficitDetalTableProps>();
const emit = defineEmits<IDeficitDetalTableEmit>();

const { $tt } = useTransate();

const state = reactive<{
  seartchString: string;
  selectedItems: IDeficitDetalTableItemWithAction[];
  detals: IDeficitDetalTableItemWithAction[];
  isAllSelect: boolean;
  showDescriptionModal: boolean;
  parametrs: null | any;
  parametrsDetal: number | null;
  description: string;
  idForSchipment: number | null;
  isShowShipmentOrderModal: boolean;
  isShowDetalModal: boolean;
  isShowBelongin: boolean;
  isShowTechProcessModal: boolean;
  techProcessID: number | null;
  selectIzd: IDeficitDetalTableItem | null;
  detalDocuments: ModelDocuments[];
}>({
  seartchString: props.searchValue || '',
  detals: [],
  selectedItems: [],
  isAllSelect: false,
  showDescriptionModal: false,
  parametrs: null,
  parametrsDetal: null,
  description: '',
  idForSchipment: null,
  isShowBelongin: false,
  techProcessID: null,
  selectIzd: null,
  detalDocuments: [],
  isShowShipmentOrderModal: false,
  isShowDetalModal: false,
  isShowTechProcessModal: false
});

const selectedIds = computed(() =>
  state.detals.filter(detal => detal.isSelected).map(detal => detal.id)
);

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

// Закрытие модального окна "Технологического процесса"
const unmountTechProcess = (): void => {
  state.techProcessID = null;
};

/**
 * Закрывает вложенные модальные окна
 */
const unmountCloseModal = (): void => {
  state.isShowBelongin = false;
  state.isShowShipmentOrderModal = false;
  state.isShowDetalModal = false;
  state.isShowTechProcessModal = false;
  state.showDescriptionModal = false;
};

const unmountDeleteStockOrder = (stockOrder: ModelStockOrder): void => {
  emit('unmount-delete-stock-order', stockOrder);
};

const unmountDeleteStockOrderItem = (
  stockOrderItem: ModelStockOrderItem
): void => {
  emit('unmount-delete-stock-order-item', stockOrderItem);
};

const unmountChangeStockOrderItem = (
  newItem: ModelStockOrderItem,
  oldItem: ModelStockOrderItem
): void => {
  emit('unmount-change-stock-order-item', newItem, oldItem);
};

watch(
  () => props.searchValue,
  () => {
    state.seartchString = props.searchValue || '';
  }
);

watch(
  () => props.detals,
  () => {
    initDetails();
  },
  {
    deep: true
  }
);

const handleSearch = (value: string) => {
  emit('unmount-search', value);
};

const handleChangeSelectProduct = (
  isSelected: boolean,
  detal: IDeficitDetalTableItemWithAction
): void => {
  detal.isSelected = isSelected;

  setSelectedItems();

  emit('unmount-select', state.selectedItems);

  setAllSelect();
};

const handleChangeAllSelect = (isSelect: boolean): void => {
  state.detals.forEach(detal => {
    detal.isSelected = isSelect;
  });

  setSelectedItems();

  emit('unmount-select', state.selectedItems);
};

const handleClickOnDemand = (detal: IDeficitDetalTableItemWithAction): void => {
  state.selectIzd = detal;

  state.isShowBelongin = true;
};

const handleClickOnName = (id: number): void => {
  state.parametrsDetal = id;
  state.isShowDetalModal = true;

  emit('unmount-open-detal', id);
};

const handleInputCount = (
  detal: IDeficitDetalTableItemWithAction,
  value: string | number
): void => {
  detal.myQuantity = Number(value);

  if (detal.isSelected) emit('unmount-select', state.selectedItems);
};

/**
 * Открывает модальное окно заказа
 * @param detal
 */
const emitOpenOrder = (
  detal: ModelDetalDeficit | IDeficitDetalTableItem
): void => {
  state.idForSchipment = detal.id;
  state.isShowShipmentOrderModal = true;
  emit('unmount-open-order', detal.id);
};

const setSelectedItems = (): void => {
  state.selectedItems = state.detals.filter(detal => detal.isSelected);
};

const setAllSelect = (): void => {
  if (state.detals.length === 0) {
    state.isAllSelect = false;
    return;
  }
  state.isAllSelect = state.detals.every(detal => detal.isSelected);
};

const getPopoverOptions = (
  detal: IDeficitDetalTableItem
): ITableItemPopoverOption[] => {
  const options = [
    {
      value: $tt('deficit.detal.table.actions.order'),
      function: () => emitOpenOrder(detal)
    },

    {
      value: $tt('deficit.detal.table.actions.note'),
      function: () => {
        state.showDescriptionModal = true;
        state.description = detal.description;
        emit('unmount-open-description', detal.description);
      }
    },

    {
      value: $tt('deficit.detal.table.actions.techProcess'),
      function: () => {
        if (!detal?.techProcess?.id)
          return showMessage('', 'Нет Технологического процесса', 'w');

        state.selectIzd = detal;
        state.detalDocuments = detal.document;
        state.techProcessID = detal.techProcess.id;
        state.isShowTechProcessModal = true;
        emit('unmount-open-tech-process', detal);
      }
    }
  ];

  return options;
};

const initDetails = (): void => {
  const copyOriginDetails: IDeficitDetalTableItem[] = JSON.parse(
    JSON.stringify(props.detals)
  );

  state.detals = copyOriginDetails.map(detal => ({
    ...detal,
    isSelected: selectedIds.value.includes(detal.id),
    popover: getPopoverOptions(detal)
  }));

  setSelectedItems();
  setAllSelect();
};

onMounted(() => {
  initDetails();
});

onUnmounted(() => {
  state.detals = [];
});
</script>

<style scoped>
.deficit-detal-table {
  width: 100%;
  color: var(--text-color);
}

.deficit-detal-table__th_checkbox {
  width: 50px;
}

.deficit-detal-table__th_popover {
  width: 28px;
}

.deficit-detal-table__th_number {
  width: 45px;
}

.deficit-detal-table__th_designation {
  width: 140px;
}

.deficit-detal-table__th_name {
  width: 260px;
}

.deficit-detal-table__th_urgency,
.deficit-detal-table__th_plane,
.deficit-detal-table__th_into-account-cbed-and-product {
  width: 100px;
}

.deficit-detal-table__th_deficit {
  width: 90px;
}

.deficit-detal-table__th_demand {
  width: 88px;
}

.deficit-detal-table__th_balance,
.deficit-detal-table__th_min-balance,
.deficit-detal-table__th_reccomendend-balance,
.deficit-detal-table__th_count {
  width: 85px;
}

.deficit-detal-table__th_status {
  width: 104px;
}

.deficit-detal-table__th_cnc {
  width: 70px;
}

.deficit-detal-table__th_standart-time {
  width: 140px;
}

.deficit-detal-table__th_order-from-production,
.deficit-detal-table__th_deficit-taking-into-account,
.deficit-detal-table__th_real-balance {
  width: 125px;
}

th.deficit-detal-table__th {
  line-height: 100%;
  height: 66px;
  --th-horizontal-padding: 8px;
  hyphens: auto;
}

div.deficit-detal-table__tooltip {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  width: 100%;
  hyphens: auto;
}

.deficit-detal-table__wrapper {
  display: flex;
  justify-content: center;
}

div.deficit-detal-table__search {
  position: sticky !important;
  left: var(--th-horizontal-padding);
  max-width: 590px;
  height: 40px !important;
}

.deficit-detal-table__row:hover {
  background-color: var(--primary-pressed-light-color);
}

.deficit-detal-table__td {
  --td-vertical-padding: 5px;
  color: var(--black3);
  hyphens: auto;
}

.deficit-detal-table__td:nth-child(5) {
  overflow-wrap: break-word;
}

.deficit-detal-table__td_center {
  text-align: center;
}

.deficit-detal-table__td_deficit {
  color: var(--error-dark-color);
}

.deficit-detal-table__name {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.deficit-detal-table__link,
.deficit-detal-table__td_link {
  color: var(--link-color);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;

  cursor: pointer;
}

fieldset.deficit-detal-table__input.input-yui-kit {
  width: 100%;
  background-color: var(--primary-hover-light-color);
}

:deep(.popover-yui-kit__options__item) {
  min-width: 110px;
}
</style>
