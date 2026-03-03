<template>
  <div class="resources-tables" :data-testid="`${props.dataTestid}`">
    <RecourcesTable
      class="resources-tables__table resources-tables__table_type"
      header-title="Тип"
      search-placeholder="Поиск по наименованию"
      :data-testid="`${props.dataTestid}-Table-Type`"
      :instance
      :items="typeItems"
      :selected-id="selectedTypeId"
      @unmount-scroll="event => unmountScroll(EnumRecourceTable.type, event)"
      @unmount-search="value => unmountSearch(EnumRecourceTable.type, value)"
      @unmount-select="id => unmountSelect(EnumRecourceTable.type, id)"
    />

    <RecourcesTable
      class="resources-tables__table resources-tables__table_subtype"
      header-title="Подтип"
      search-placeholder="Поиск по наименованию"
      :data-testid="`${props.dataTestid}-Table-Subtype`"
      :instance
      :items="subtypeItems"
      :selected-id="selectedSubtypeId"
      @unmount-scroll="event => unmountScroll(EnumRecourceTable.subtype, event)"
      @unmount-search="value => unmountSearch(EnumRecourceTable.subtype, value)"
      @unmount-select="id => unmountSelect(EnumRecourceTable.subtype, id)"
    />

    <RecourcesTable
      v-if="isShowEntity"
      class="resources-tables__table resources-tables__table_name"
      header-title="Наименование"
      search-placeholder="Поиск по наименованию"
      :data-testid="`${props.dataTestid}-Table-Entity`"
      :hiden-ids
      :instance
      :items="entityItems"
      :type
      @unmount-doublt-click="unmountDoubleClick"
      @unmount-scroll="event => unmountScroll(EnumRecourceTable.entity, event)"
      @unmount-search="value => unmountSearch(EnumRecourceTable.entity, value)"
      @unmount-select="id => unmountSelect(EnumRecourceTable.entity, id)"
    />

    <ModalInstrumentInformation
      :id="state.selectedDoubleClickId"
      :data-testid="`${props.dataTestid}-ModalInstrumentInformation`"
      :open="state.isShowInstrument"
      @unmount-close="unmountCloseModal"
    />

    <ModalEquipment
      :id="state.selectedDoubleClickId"
      :data-testid="`${props.dataTestid}-ModalEquipment`"
      :open="state.isShowEquipment"
      @unmount-close="unmountCloseModal"
    />

    <ModalInventary
      :id="state.selectedDoubleClickId"
      :open="state.isShowInventary"
      @unmount-close="unmountCloseModal"
    />

    <ModalMaterialInformation
      :id="state.selectedDoubleClickId"
      :open="state.isShowMaterial"
      @unmount-close="unmountCloseModal"
    />
  </div>
</template>

<script setup lang="ts">
import ModalEquipment from '@/components/Equipment/ModalInformation.vue';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation.vue';
import ModalInventary from '@/components/Inventary/ModalInformation.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { EnumRecourceTable } from '@/components/Recources/enum/enum';
import {
  IRecourceItem,
  IRecourcesTablesEmit,
  IRecourcesTablesProps
} from '@/components/Recources/interface/interface';
import RecourcesTable from '@/components/Recources/RecourcesTable.vue';
import { EnumEntityDeliveryItem } from '@pksep/zod-shared';
import { reactive } from 'vue';

defineOptions({
  name: 'RecourcesTables'
});

const props = withDefaults(defineProps<IRecourcesTablesProps>(), {
  dataTestid: 'RecourcesTables',
  isShowEntity: true
});
const emit = defineEmits<IRecourcesTablesEmit>();

const state = reactive<{
  selectedDoubleClickId: number | null;
  isShowInstrument: boolean;
  isShowInventary: boolean;
  isShowEquipment: boolean;
  isShowMaterial: boolean;
}>({
  selectedDoubleClickId: null,
  isShowEquipment: false,
  isShowInstrument: false,
  isShowInventary: false,
  isShowMaterial: false
});

const unmountScroll = (type: EnumRecourceTable, event: Event): void =>
  emit('unmount-scroll', type, event);

const unmountSearch = (type: EnumRecourceTable, value: string): void =>
  emit('unmount-search', type, value);

const unmountSelect = (type: EnumRecourceTable, id: number | null): void =>
  emit('unmount-select', type, id);

const unmountDoubleClick = (item: IRecourceItem): void => {
  state.selectedDoubleClickId = item.id;

  switch (props.type) {
    case EnumEntityDeliveryItem.material:
      state.isShowMaterial = true;
      break;

    case EnumEntityDeliveryItem.equipment:
      state.isShowEquipment = true;
      break;

    case EnumEntityDeliveryItem.instrument:
      state.isShowInstrument = true;
      break;

    case EnumEntityDeliveryItem.inventary:
      state.isShowInventary = true;
      break;

    default:
      break;
  }
};

const unmountCloseModal = (): void => {
  state.isShowEquipment = false;
  state.isShowInstrument = false;
  state.isShowInventary = false;
  state.isShowMaterial = false;
};
</script>

<style scoped>
.resources-tables {
  display: flex;
  gap: var(--gap, 6px);
}
.resources-tables__table {
  flex: 1 1 0;
  height: var(--height-table, auto);
  max-height: var(--max-height-table, auto);
  margin-right: 10px;
}

.resources-tables__table:last-child {
  margin-right: 0;
}

.resources-tables__table:has(.scroll-wrapper__track_vertical) {
  margin-right: 0;
}

.resources-tables__table_subtype {
  max-width: var(--max-width-subtype, auto);
}

.resources-tables__table_type {
  max-width: var(--max-width-type, auto);
}

.resources-tables__table_name {
  max-width: var(--max-width-name, auto);
}

.resources-tables__head-row {
}

.resources-tables__th {
  height: 60px;
}

.resources-tables__row {
}

.resources-tables__table_type td,
.resources-tables__table_subtype td {
  text-align: center;
}
</style>
