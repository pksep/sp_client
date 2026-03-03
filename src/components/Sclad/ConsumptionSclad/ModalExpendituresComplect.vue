<template>
  <ModalRight
    v-bind="props"
    class="modal-expenditures-complect"
    width="758px"
    :data-testid="`${props.dataTestid}`"
    :loader="state.loader"
    @close="unmountClose"
  >
    <template #title>Расход со склада, заказ</template>

    <template #default>
      <BaseAccordion
        class="modal-expenditures-complect__accordion"
        :data-testid="`${props.dataTestid}-AccordionCbed`"
      >
        <template #title>Сборки</template>

        <template #default>
          <ExpendituresComplectationTable
            v-if="state.cbeds.length"
            class="modal-expenditures-complect__table"
            :data-testid="`${props.dataTestid}-AccordtionCbed-Table`"
            :items="state.cbeds"
          />

          <div
            v-else
            class="modal-expenditures-complect__empty"
            data-testId="ModalExpendtituresComplect-Empty"
          >
            <span
              class="modal-expenditures-complect__attention"
              data-testId="ModalExpendtituresComplect-Span"
              >*</span
            >Здесь пока что ничего нет
          </div>
        </template>
      </BaseAccordion>

      <BaseAccordion class="modal-expenditures-complect__accordion">
        <template #title>Детали</template>

        <template #default>
          <ExpendituresComplectationTable
            v-if="state.datals.length"
            class="modal-expenditures-complect__table"
            :items="state.datals"
          />

          <div
            v-else
            class="modal-expenditures-complect__empty"
            data-testId="ModalExpendtituresComplect-Empty"
          >
            <span
              class="modal-expenditures-complect__attention"
              data-testId="ModalExpendtituresComplect-Span"
              >*</span
            >Здесь пока что ничего нет
          </div>
        </template>
      </BaseAccordion>

      <BaseAccordion class="modal-expenditures-complect__accordion">
        <template #title>Материалы</template>

        <template #default>
          <ExpendituresComplectationTable
            v-if="state.materials.length"
            class="modal-expenditures-complect__table"
            :items="state.materials"
          />

          <div
            v-else
            class="modal-expenditures-complect__empty"
            data-testId="ModalExpendtituresComplect-Empty"
          >
            <span
              class="modal-expenditures-complect__attention"
              data-testId="ModalExpendtituresComplect-Span"
              >*</span
            >Здесь пока что ничего нет
          </div>
        </template>
      </BaseAccordion>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /consumptionsclad Расход со склада
 * [DiscoveryConditions]:
 * Кликнул на иконку плюса  "Комплектация"
 */

import { reactive, watch } from 'vue';
import ModalRight from '@/UI/ModalRight.vue';
import {
  IExpendituresComplectationItem,
  IModalExpendituresComplect
} from '@/components/Sclad/ConsumptionSclad/interfaces/interfaces';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import BaseAccordion from '@/UI/Accordion/BaseAccordion.vue';
import ExpendituresComplectationTable from '@/components/Sclad/ConsumptionSclad/ExpendituresComplectationTable.vue';
import {
  ActionEntityTypes,
  EntityCommonSpecificationArray,
  ModelCbed,
  ModelDetal,
  ModelProduct,
  ModelSpecificationAttributes,
  PositionItemType
} from '@pksep/zod-shared';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useSpecificationStore } from '@/stores/specification';

const productStore = useProductStore();
const specificationStore = useSpecificationStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();

const props = withDefaults(defineProps<IModalExpendituresComplect>(), {
  dataTestid: 'ModalExpendituresComplect'
});
const emit = defineEmits<IYModalEmit>();

const state = reactive<{
  loader: boolean;
  materials: IExpendituresComplectationItem[];
  datals: IExpendituresComplectationItem[];
  cbeds: IExpendituresComplectationItem[];
}>({
  loader: false,
  materials: [],
  cbeds: [],
  datals: []
});

const unmountClose = (): void => emit('unmount-close');

const init = async (): Promise<void> => {
  if (!props.entityId || !props.entityType) return;
  state.loader = true;

  let detal: ModelDetal | null = null;
  let cbed: ModelCbed | null = null;
  let product: ModelProduct | null = null;

  switch (props.entityType) {
    case PositionItemType.detal:
      {
        detal = await detalStore.getOneDetal({
          id: props.entityId,
          modelsInclude: []
        });
      }
      break;
    case PositionItemType.cbed:
      {
        cbed = await cbedStore.getOneCbEdById({ id: props.entityId });
      }
      break;
    case PositionItemType.product:
      {
        product = await productStore.getAllProductById({
          id: props.entityId,
          modelsInclude: []
        });
      }
      break;
  }

  const cbedList: EntityCommonSpecificationArray =
    product?.listCbed || cbed?.listCbed || [];
  const detalList: EntityCommonSpecificationArray =
    product?.listDetal || cbed?.listDetal || [];
  const materialList: EntityCommonSpecificationArray =
    detal?.materialList || product?.materialList || cbed?.materialList || [];

  const specificationAttributel = await specificationStore.getAttributesFromIds(
    {
      attributes: ['id', 'attention', 'discontinued', 'description'],
      cbedIds: cbedList.map(item => item.id),
      detalIds: detalList.map(item => item.id),
      materialIds: materialList.map(item => item.id)
    }
  );

  state.cbeds = getComplectationItems(
    cbedList,
    specificationAttributel,
    ActionEntityTypes.cbed
  );
  state.datals = getComplectationItems(
    detalList,
    specificationAttributel,
    ActionEntityTypes.detal
  );
  state.materials = getComplectationItems(
    materialList,
    specificationAttributel,
    ActionEntityTypes.material
  );

  state.loader = false;
};

const getComplectationItems = (
  list: EntityCommonSpecificationArray,
  attributes: ModelSpecificationAttributes,
  type: ActionEntityTypes
): IExpendituresComplectationItem[] => {
  return list.map(item => {
    let attention = false;
    let discontinued = false;
    let description = '';

    switch (type) {
      case ActionEntityTypes.cbed:
        {
          const specificationsAttribute = attributes.cbeds.find(
            attr => item.id === attr.id
          );
          attention = specificationsAttribute?.attention || false;
          discontinued = specificationsAttribute?.discontinued || false;
          description = specificationsAttribute?.description || '';
        }
        break;

      case ActionEntityTypes.detal:
        {
          const specificationsAttribute = attributes.detals.find(
            attr => item.id === attr.id
          );
          attention = specificationsAttribute?.attention || false;
          discontinued = specificationsAttribute?.discontinued || false;
          description = specificationsAttribute?.description || '';
        }
        break;

      case ActionEntityTypes.material:
        {
          const specificationsAttribute = attributes.materials.find(
            attr => item.id === attr.id
          );
          attention = specificationsAttribute?.attention || false;
          description = specificationsAttribute?.description || '';
        }
        break;
    }

    return {
      count: item.quantity,
      designation: item.designation,
      name: item.name,
      discontinued,
      attention,
      description,
      price: 0
    };
  });
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      init();
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-expenditures-complect {
}
.modal-expenditures-complect__accordion {
}

.modal-expenditures-complect__table {
}

.modal-expenditures-complect__empty {
  color: var(--text-color);
  font-size: 14px;
}

.modal-expenditures-complect__attention {
  color: var(--error-dark-color);
}
</style>
