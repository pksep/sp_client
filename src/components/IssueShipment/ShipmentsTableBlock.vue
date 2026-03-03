<template>
  <section :data-testid="props.dataTestid">
    <div
      class="shipments_filter"
      :data-testid="`${props.dataTestid}-ShipmentsFilter`"
    >
      <YCalendar
        is-range
        :data-testid="`${props.dataTestid}-Calendar`"
        :range="state.rangeToTable"
        @change="unmountDatepickerRange"
      />
      <FilterType
        is="statusType"
        title="Статус:"
        :data-testid="`${props.dataTestid}-FilterType`"
        :max-show-count="1"
        :selected-values="state.status"
        @change="unmountSortStatus"
      />
      <FilterSelect
        title="Покупатели: "
        :data-testid="`${props.dataTestid}-FilterSelect`"
        :is-open-modal="state.showBuyersModal"
        :selected-label="state.selectedBuyer?.name"
        @clear="clearSelectedBuyer"
        @click="state.showBuyersModal = true"
      />
      <YButton
        size="small"
        pill
        :data-testid="`${props.dataTestid}-Clear`"
        :disabled="isClearDisabled"
        @click="clearAllFilters"
        >Сбросить</YButton
      >
    </div>
    <div
      class="shipments_block"
      :data-testid="`${props.dataTestid}-ShipmentsBlock`"
    >
      <div class="shipments-table-block__table-wrapper">
        <ShipmentsTable
          ref="shipmentsTableRef"
          class="shipments-table-block__table"
          :buyer-id="state.selectedBuyer?.id || 0"
          :data-testid="`${props.dataTestid}-ShipmentsTable`"
          :is-sclad="props.isSclad"
          :is-show-kit-remnants="props.isShowKitRemnants"
          :is-show-plus="props.isShowPlus"
          :range="state.rangeToTable"
          :shipment-sclad="true"
          :shipment-status="state.status"
          @unmount="unmountTableShipments"
        />
      </div>
    </div>

    <ModalListBuyer
      v-if="state.showBuyersModal"
      :data-testid="`${props.dataTestid}-ModalListBuyer`"
      :default-buyer="state.selectedBuyer"
      @change="selectBuyer"
      @unmount="state.showBuyersModal = false"
    />

    <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
  </section>
</template>

<script setup lang="ts">
import ShipmentsTable from '@/components/IssueShipment/ShipmentsTable.vue';
import { computed, reactive, ref } from 'vue';
import { IShipmentsTableBlockProps } from '@/components/IssueShipment/interfaces/interfaces';
import { ModelCompany, statusShipment } from '@pksep/zod-shared';
import FilterType from '@/UI/FilterType.vue';
import FilterSelect from '@/UI/FilterSelect.vue';
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';
import { isEqual } from 'lodash';
import { type IRangeForDatePicker } from '@pksep/yui';

const emit = defineEmits(['unmount-select-shipment']);
const props = withDefaults(defineProps<IShipmentsTableBlockProps>(), {
  isSclad: false,
  isShowKitRemnants: false,
  isShowPlus: false,
  enableSelecting: false
});

const defaultStatus = [statusShipment.order, statusShipment.overbue];

const state = reactive({
  showShipmentModal: false,
  showBuyersModal: false,
  selectedBuyer: null,
  selectShipments: null,
  loader: false,
  rangeToTable: {
    start: null,
    end: null
  },
  status: defaultStatus
});

const shipmentsTableRef = ref(null);

const isClearDisabled = computed(
  () =>
    isEqual(defaultStatus, state.status) &&
    !state.selectedBuyer &&
    !state.rangeToTable.end &&
    !state.rangeToTable.start
);

const unmountDatepickerRange = (range: IRangeForDatePicker): void => {
  if (range) state.rangeToTable = range;
};

const unmountSortStatus = async val => {
  if (val.length > 0) {
    state.status = val;
  } else {
    state.status = [
      statusShipment.order,
      statusShipment.overbue,
      statusShipment.ban,
      statusShipment.done
    ];
  }
};

const selectBuyer = (buyer: ModelCompany) => {
  state.selectedBuyer = buyer;
};

const clearSelectedBuyer = () => {
  state.selectedBuyer = null;
};

const shipmentComplit = async (result = false) => {
  if (!result) return false;

  shipmentsTableRef.value.updateClearPagination();
  state.status = [statusShipment.done];
  state.loader = false;
};

const clearAllFilters = async () => {
  state.selectedBuyer = null;
  state.rangeToTable = {
    start: null,
    end: null
  };
  state.status = [statusShipment.order, statusShipment.overbue];
};

const unmountTableShipments = sh => {
  state.selectShipments = sh;
  emit('unmount-select-shipment', sh);
};

defineExpose({
  shipmentComplit
});
</script>

<style scoped>
.shipments_filter {
  display: flex;
  height: 44px;
  gap: 10px;
}

.shipments_block {
  margin-top: 15px;
}

.komplect_p span {
  border-bottom: 1px solid #d3d3d3;
  border-left: 1px solid #d3d3d3;
}

:deep(.date-picker-yui-kit__header .small) {
  padding: 0;
  min-height: 24px;
}

.shipments-table-block__table-wrapper {
  padding: 15px;
  padding-bottom: 4px;
  background-color: var(--white);
  border-radius: 10px;
}

.shipments-table-block__table {
  height: calc(100vh - 304px);

  &:has(.is-sclad) {
    height: fit-content;
    max-height: calc(100vh - 319px);
  }
}
</style>
