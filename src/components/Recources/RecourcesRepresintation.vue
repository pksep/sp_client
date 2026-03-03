<template>
  <div class="recources-represintation" :data-testid="`${props.dataTestid}`">
    <YSwitch
      class="recources-represintation__switch"
      :data-testid="`${props.dataTestid}-SwitchTypesEntity`"
      :default-value="selectedType"
      :items="switchTypesEntity"
      :theme="type"
      @change="unmountSwitchEntityType"
    />

    <YSwitch
      v-if="stateRecourcesTable.type === EnumEntityDeliveryItem.material"
      class="recources-represintation__switch"
      :data-testid="`${props.dataTestid}-SwitchMaterialTypes`"
      :default-value="selectedSubtype"
      :items="switchMaterialTypes"
      :theme="type"
      @change="unmountSwitchMaterialWithReset"
    />

    <YSwitch
      v-if="stateRecourcesTable.type === EnumEntityDeliveryItem.instrument"
      class="recources-represintation__switch"
      :data-testid="`${props.dataTestid}-SwitchInstrumentTypes`"
      :default-value="selectedSubtype"
      :items="switchInstrumentTypes"
      :theme="type"
      @change="unmountSwitchInstrumentWithReset"
    />
    <RecourcesTables
      class="recources-represintation__table"
      :data-testid="`${props.dataTestid}-RecourcesTables`"
      :entity-items="stateEntity.items"
      :hiden-ids
      :instance
      :is-show-entity
      :selected-subtype-id="selectedSubtypeId"
      :selected-type-id="selectedTypeId"
      :subtype-items="stateSubtype.items"
      :type="stateRecourcesTable.type"
      :type-items="stateType.items"
      @unmount-scroll="unmountScroll"
      @unmount-search="unmountSearch"
      @unmount-select="unmountSelect"
    />
  </div>
</template>

<script setup lang="ts">
import { EnumRecourceTable } from '@/components/Recources/enum/enum';
import useRecourcesTables from '@/components/Recources/extensions/use-recources-tables';
import {
  IRecourcesRepresintationEmit,
  IRecourcesRepresintationProps
} from '@/components/Recources/interface/interface';
import RecourcesTables from '@/components/Recources/RecourcesTables.vue';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import {
  EnumEntityDeliveryItem,
  InstansMaterial,
  InstansTypeInstrument
} from '@pksep/zod-shared';
import { computed, onMounted } from 'vue';

defineOptions({
  name: 'RecourcesRepresintation'
});
const props = withDefaults(defineProps<IRecourcesRepresintationProps>(), {
  dataTestid: 'RecourcesRepresintation',
  isShowEntity: true,
  type: 'default'
});
const emit = defineEmits<IRecourcesRepresintationEmit>();

const instance = computed(() => {
  switch (stateRecourcesTable.type) {
    case EnumEntityDeliveryItem.material:
      return stateRecourcesTable.materialType;

    case EnumEntityDeliveryItem.instrument:
      return stateRecourcesTable.instumentType;

    default:
      return undefined;
  }
});

const {
  state: stateRecourcesTable,
  stateSubtype,
  stateType,
  stateEntity,
  switchTypesEntity,
  switchMaterialTypes,
  switchInstrumentTypes,
  unmountSwitchEntity,
  unmountSwitchInstrument,
  unmountSwitchMaterial,
  fetchTypeItems,
  fetchSubtypeItems,
  fetchRecourceEntity,
  callPaginationSubtype,
  callPaginationType,
  callPaginationEntity,
  unmountSearchSubtype,
  unmountSearchType,
  unmountSearchEntity
} = useRecourcesTables(
  {
    switches: props.switchesType,
    filters: { selectedTypeId: props.selectedTypeId }
  },
  props.isShowEntity
);

const unmountScroll = (type: EnumRecourceTable, event: Event): void => {
  switch (type) {
    case EnumRecourceTable.type:
      callPaginationType(event);
      break;

    case EnumRecourceTable.subtype:
      callPaginationSubtype(event);
      break;

    case EnumRecourceTable.entity:
      callPaginationEntity(event);
      break;

    default:
      break;
  }
};

const unmountSearch = (type: EnumRecourceTable, value: string): void => {
  switch (type) {
    case EnumRecourceTable.type:
      unmountSearchType(value);
      break;

    case EnumRecourceTable.subtype:
      unmountSearchSubtype(value);
      break;

    case EnumRecourceTable.entity:
      unmountSearchEntity(value);
      break;

    default:
      break;
  }
};

const unmountSelect = (type: EnumRecourceTable, id: number | null): void => {
  switch (type) {
    case EnumRecourceTable.type:
      stateEntity.selectedTypeId = id;
      stateSubtype.selectedTypeId = id;

      stateEntity.selectedSubtypeId = null;

      if (id) {
        const item = stateType.items.find(item => item.id === id);
        emit('unmount-select-type', item);
      } else {
        emit('unmount-select-type', null);
      }
      break;

    case EnumRecourceTable.subtype:
      stateEntity.selectedSubtypeId = id;

      if (id) {
        const item = stateSubtype.items.find(item => item.id === id);
        emit('unmount-select-subtype', item);
      } else {
        emit('unmount-select-subtype', null);
      }
      break;

    case EnumRecourceTable.entity:
      if (id) {
        const item = stateEntity.items.find(item => item.id === id);
        emit('unmount-select', item);
      } else {
        emit('unmount-select', null);
      }

      break;

    default:
      break;
  }
};

const unmountSwitchMaterialWithReset = (
  filter: ISwitchEmitItem<InstansMaterial>
): void => {
  emit('unmount-select', null);
  const key = unmountSwitchMaterial(filter);

  emit('unmount-change-entity-subtype', key);
};

const unmountSwitchInstrumentWithReset = (
  filter: ISwitchEmitItem<InstansTypeInstrument>
): void => {
  emit('unmount-select', null);
  const key = unmountSwitchInstrument(filter);

  emit('unmount-change-entity-subtype', key);
};

/**
 * Обрабатывает изменение типа сущнсоти (материал, инструмент, оборудование, техника и инвентарь)
 *
 * Отдает выбаранный тип родительскому компоненту
 * @param filter
 */
const unmountSwitchEntityType = (
  filter: ISwitchEmitItem<EnumEntityDeliveryItem>
): void => {
  const key = unmountSwitchEntity(filter);
  emit('unmount-change-entity-type', key);
};

onMounted(async () => {
  await Promise.all([
    fetchTypeItems(),
    fetchSubtypeItems(),
    fetchRecourceEntity()
  ]);
});
</script>

<style scoped>
.recources-represintation {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.recources-represintation .recources-represintation__switch {
  width: max-content;
}

.recources-represintation__table {
}
</style>
