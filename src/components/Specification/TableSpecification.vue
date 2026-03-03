<template>
  <div
    class="table-yui-kit__border"
    data-testid="Specification-TableSpecification"
  >
    <table class="table-yui-kit" :data-testid="props.dataTestid">
      <thead
        class="table-yui-kit__thead"
        data-testid="Specification-TableSpecification-Thead"
      >
        <tr
          class="table-yui-kit__tr"
          data-testid="TableSpecification-Thead-TableRow"
        >
          <th
            class="table-yui-kit__th colored"
            data-testid="TableSpecification-Thead-Number"
            width="10%"
          >
            №
          </th>
          <th
            class="table-yui-kit__th colored"
            data-testid="TableSpecification-Thead-Designation"
            width="25%"
          >
            Обозначение
          </th>
          <th
            class="table-yui-kit__th colored"
            data-testid="TableSpecification-Thead-Name"
            width="40%"
          >
            Наименование
          </th>
          <th
            class="table-yui-kit__th colored"
            data-testid="TableSpecification-Thead-Ez"
            width="10%"
          >
            Ед.
          </th>
          <th
            class="table-yui-kit__th colored"
            data-testid="TableSpecification-Thead-Quantity"
            width="15%"
          >
            Кол-во
          </th>
        </tr>
      </thead>

      <tbody
        class="table-yui-kit__tbody"
        data-testid="TableSpecification-Tbody"
      >
        <template
          v-for="(specification, idy) in state.tableSpecification"
          :key="idy"
        >
          <template v-if="specification.entities">
            <tr
              class="table-yui-kit__tr"
              :data-testid="`TableSpecification-Tbody-TableRowHead${idy}`"
            >
              <td
                class="table-yui-kit__td table-specification__colored-th"
                colspan="5"
                :data-testid="`TableSpecification-TableRowHead-Title${idy}`"
              >
                {{ specification.title }}
              </td>
            </tr>
            <tr
              class="draggable-table__tr"
              :data-testid="`TableSpecification-DraggableTableRow${idy}`"
            >
              <td
                class="draggable-table__td"
                colspan="5"
                :data-testid="`TableSpecification-DraggableTableRow-TableCell${idy}`"
              >
                <table
                  class="draggable-table"
                  :data-testid="`TableSpecification-DraggableTable${idy}`"
                >
                  <Draggable
                    handle=".table-yui-kit__draggable"
                    item-key="order"
                    tag="tbody"
                    :data-testid="`TableSpecification-DraggableTable-Body${idy}`"
                    :disabled
                    :group="{ name: `entities`, pull: false, put: false }"
                    :list="specification.entities"
                    @change="unmountChangeDraggable"
                  >
                    <template #item="{ element: entity, index: index }">
                      <template v-if="entity">
                        <tr
                          :key="entity.id"
                          class="table-yui-kit__tr table-yui-kit__draggable"
                          :data-testid="`TableSpecification-TableRowEntity${entity.id}`"
                          @click="clickFn(specification.type, entity.id)"
                        >
                          <td
                            class="table-yui-kit__td"
                            width="10%"
                            :data-testid="`TableSpecification-TableEntity-TableDataIndex${entity.id}`"
                          >
                            {{ index + 1 }}
                          </td>
                          <td
                            class="table-yui-kit__td"
                            width="25%"
                            :data-testid="`TableSpecification-TableEntity-TableDataDesignation${entity.id}`"
                          >
                            {{ entity.designation }}
                          </td>
                          <td
                            class="table-yui-kit__td table-yui-kit__td_text-start"
                            width="40%"
                            :data-testid="`TableSpecification-TableEntity-TableDataName${entity.id}`"
                          >
                            {{ entity.name }}
                            <AlertTriangle
                              v-if="entity?.attention"
                              :text="entity?.description"
                            />
                            <DiscontinuedIcon v-if="entity.discontinued" />
                          </td>
                          <td
                            class="table-yui-kit__td"
                            width="10%"
                            :data-testid="`TableSpecification-TableEntity-TableDataUnit${entity.id}`"
                          >
                            <span
                              :data-testid="`TableSpecification-TableEntity-TableDataUnit${entity.id}`"
                            >
                              {{ getUnitShortName(entity.measureId) }}
                            </span>
                          </td>
                          <td
                            class="table-yui-kit__td table-yui-kit__td-center"
                            width="15%"
                            :data-testid="`TableSpecification-TableEntity-TableDataQuantity${entity.id}`"
                          >
                            {{ entity.quantity }}
                          </td>
                        </tr>
                      </template>
                    </template>
                  </Draggable>
                </table>
              </td>
            </tr>
          </template>
        </template>
      </tbody>
    </table>
  </div>

  <ModalCbed
    :id="state.parametrs.cbedId"
    :data-testid="`ModalCbed`"
    :open="state.isShowCbedModal"
    @unmount="unmountCloseModal"
  />
  <ModalDetal
    v-if="!!state.parametrs.detalId"
    :id="state.parametrs.detalId"
    :data-testid="`ModalDetal`"
    @unmount="state.parametrs.detalId = null"
  />
  <ModalMaterialInformation
    :id="state.parametrs.materialId"
    :data-testid="`ModalMaterialInformation`"
    :open="Boolean(state.parametrs.materialId)"
    @unmount-close="state.parametrs.materialId = null"
  />
</template>
<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import type {
  ISpecificationProps,
  ISpecificationTableEmit
} from '@/components/Specification/interfaces/interfaces';
import Draggable from 'vuedraggable';
import {
  specificationItemsType,
  TSpecificatuionItemsType
} from '@/extensions/interface/interface';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { useSpecificationStore } from '@/stores/specification';
import { mergeAttributes } from '@/utils';
import { ActionEntityTypes, ModelEdizm } from '@pksep/zod-shared';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { useEdizmStore } from '@/stores/edizm';
import { storeToRefs } from 'pinia';
import useTransate from '@/extensions/use-translate';

const emits = defineEmits<ISpecificationTableEmit>();
const { $tt } = useTransate();
const edizmStore = useEdizmStore();
const specificationStore = useSpecificationStore();

const { allTypeEdizm } = storeToRefs(edizmStore);

const props = withDefaults(defineProps<ISpecificationProps>(), {
  tableSpecification: () => [],
  disabled: true
});

const state = reactive<{
  tableSpecification: specificationItemsType[];
  parametrs: {
    materialId: number | null;
    detalId: number | null;
    cbedId: number | null;
  };
  isShowCbedModal: boolean;
  units: ModelEdizm[];
}>({
  tableSpecification: [],
  parametrs: {
    materialId: null,
    detalId: null,
    cbedId: null
  },
  isShowCbedModal: false,
  units: []
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
};

const clickFn = (type: TSpecificatuionItemsType, id: number): void => {
  switch (type) {
    case ActionEntityTypes.cbed:
      state.parametrs.cbedId = id;
      state.isShowCbedModal = true;
      break;

    case ActionEntityTypes.detal:
      state.parametrs.detalId = id;
      break;

    case ActionEntityTypes.material:
      state.parametrs.materialId = id;
      break;
  }
};

const unmountChangeDraggable = (): void => {
  emits('unmount-draggable', state.tableSpecification);
};

const getUnitShortName = (id: number): string => {
  const unit = state.units.find(item => item.id === id);

  if (!unit) return 'шт';

  return $tt('unitDefignation', unit.short_name);
};

watch(
  () => JSON.stringify(props.tableSpecification),
  async () => {
    state.tableSpecification = props.tableSpecification;

    const cbedIds =
      state.tableSpecification[0]?.entities.map(item => item.id) || [];
    const detalIds =
      state.tableSpecification[1]?.entities.map(item => item.id) || [];
    if (cbedIds.length || detalIds.length) {
      const attributes = await specificationStore.getAttributesFromIds({
        cbedIds,
        detalIds,
        attributes: ['id', 'discontinued', 'attention', 'description']
      });

      state.tableSpecification[0].entities = mergeAttributes(
        state.tableSpecification[0]?.entities || [],
        attributes.cbeds
      );
      if (state.tableSpecification[1]) {
        state.tableSpecification[1].entities = mergeAttributes(
          state.tableSpecification[1]?.entities || [],
          attributes.detals
        );
      }
    }
  },
  { immediate: true }
);

onMounted(async () => {
  await edizmStore.getAllTypeEdizm();
  state.units =
    allTypeEdizm.value.find(item => item.name === 'Quantitative units')
      ?.edizm || [];
});
</script>

<style scoped>
.table-specification__colored-th {
  color: var(--primary-color);
  font-weight: bold;
  padding: 14.5px 0 !important;
  font-size: 16px;

  &:hover {
    background-color: var(--white);
  }
}

div.table-yui-kit__border {
  --margin-bottom: 0px;
  width: var(--width, inherit);
}

table.table-yui-kit {
  border: initial;
  margin-top: 0;
  font-size: 14px;
  width: 100%;
  table-layout: fixed;
  background-color: var(--white);
}

table.table-yui-kit th.table-yui-kit__th.colored {
  --font-color: #1d2433;
  height: 66px;
  font-size: 14px;
  color: var(--font-color);
}

table.table-yui-kit th.table-yui-kit__th.colored {
  padding: 13px 0;
}

td.table-yui-kit__td_text-start {
  text-align: start;
}

table.table-yui-kit tbody {
  tr.table-yui-kit__tr:last-child td.table-yui-kit__td {
    border-bottom: 0.5px solid var(--border-color);
  }
}

table.draggable-table {
  width: 100%;
  border: 0;
  font-size: inherit;
}

.accessory {
  position: relative;
}

td.draggable-table__td {
  padding: 0;
  border: 0;
}

td {
  overflow-wrap: anywhere;
}
</style>
