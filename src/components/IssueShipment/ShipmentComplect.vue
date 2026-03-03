<template>
  <div :data-testid="props.dataTestid">
    <div :data-testid="`${props.dataTestid}-Block`">
      <h3
        v-if="props.inEditor"
        class="in-editor"
        :data-testid="`${props.dataTestid}-Header-Editor`"
      >
        Комплектация
      </h3>
      <h3 v-else :data-testid="`${props.dataTestid}-Header-Order`">
        Комплектация заказа {{ props.selectProduct?.articl }}
      </h3>
      <YButton
        class="specification__btns-full"
        size="small"
        type="outline"
        :data-testid="`${props.dataTestid}-Button-Full`"
        @click="openModalComplect"
      >
        Полная спецификация
      </YButton>
      <div id="table" :data-testid="`${props.dataTestid}-Table-Container`">
        <TableSpecification
          ref="refTableSpecification"
          :data-testid="`${props.dataTestid}-Table-Spec`"
          :table-specification="state.tableSpecification"
          :type="ActionEntityTypes.cbed"
        />
      </div>
      <YButton
        v-if="!props.inEditor"
        class="print-btn small"
        :data-testid="`${props.dataTestid}-Print-Button`"
        @click="printComplit"
      >
        <template #left-icon>
          <YIcon
            height="16"
            name="printer"
            width="16"
            :data-testid="`${props.dataTestid}-Printer-Icon`"
          />
        </template>
        Печать
      </YButton>
    </div>
  </div>
  <ModalComplect
    v-if="state.showComplectModal"
    :id="props.selectProduct?.id"
    :data-testid="`${props.dataTestid}-Modal-Complect`"
    :type="ActionEntityTypes.product"
    @unmount="state.showComplectModal = false"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка далее модальное окно ShipmentsModal
 * [DiscoveryConditions]:
 * Кликнул на ячейку "иконка крестик" в колонке Комплектация/особенности заказа
 */

import { random } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { IModalComplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import TableSpecification from '@/components/Specification/TableSpecification.vue';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import ModalComplect from '@/components/BaseProduct/ModalComplect.vue';
import print from 'print-js';
import { useProductStore } from '@/stores/product';

const authStore = useAuthStore();
const productStore = useProductStore();
const emits = defineEmits(['close']);
const props = withDefaults(defineProps<IModalComplectProps>(), {
  dataTestid: 'ShipmensComplect',
  inEditor: false
});

const state = reactive({
  openModal: false,
  parametrs_cbed: null,
  cbedModalKey: random(1, 999),
  parametrs_detal: null,
  detalModalKey: random(1, 999),
  tableSpecification: [
    {
      entities: [],
      title: 'Сборочная единица (Тип Сб)'
    },
    {
      entities: [],
      title: 'Детали (Тип Д)'
    },
    {
      entities: [],
      title: 'Стандартные или покупные детали (Тип ПД)'
    },
    {
      entities: [],
      title: 'Расходные материалы (Тип РМ)'
    }
  ],
  showComplectModal: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  ),
  loader: false
});

watch(
  () => props.kol,
  async () => {
    await updateData();
  }
);

const updateData = async () => {
  state.loader = true;

  if (!props.selectProduct?.id) return;
  const res = await productStore.getAllProductByIdLight(props.selectProduct.id);
  if (!res) {
    closeModal();
    state.tableSpecification = useSpecificationItems({
      entity: {
        cbed: [],
        detal: [],
        pokDet: [],
        material: []
      },
      kol: props.kol
    });
    return;
  }

  if (props.selectProduct?.id) {
    state.tableSpecification = useSpecificationItems({
      entity: {
        cbed: props.selectProduct.listCbed,
        detal: props.selectProduct.listDetal,
        pokDet: props.selectProduct.listPokDet,
        material: props.selectProduct.materialList
      },
      kol: props.kol
    });
  }

  state.loader = false;
  state.openModal = true;
};

const printComplit = () => {
  print({
    printable: 'table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: `Комплектация заказа ${props.selectProduct?.articl}`,
    font_size: '10pt'
  });
};

const openModalComplect = (): void => {
  state.showComplectModal = true;
};

const closeModal = () => {
  state.openModal = false;

  emits('close');
};

watch(
  () => props.selectProduct?.id,
  async () => {
    await updateData();
  }
);

onMounted(async () => {
  updateData();
});
</script>

<style scoped>
h3 {
  font-weight: 700;
  font-size: 20px;
  line-height: 24.2px;
  margin: 0;

  &.in-editor {
    font-weight: 400;
    font-size: 18px;
    line-height: 21.78px;
    color: #181818;
  }
}

.specification__btns-full {
  width: 100%;
  margin-block: 15px;
  justify-content: center;
}

.print-btn {
  margin-left: auto;
  margin-top: 10px;
  padding-block: 5px;
}

:deep(.table-yui-kit thead.table-yui-kit__thead) {
  position: static;
}
</style>
