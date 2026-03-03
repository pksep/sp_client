<template>
  <BasePage class="ostatki-pcbd" data-testid="OstatkPCBD-Div-Container">
    <template #title>
      {{ $tt('views.ostatkiPCBD.title') }}
      {{ $tt('views.ostatkiPCBD.additionToTitle') }}
    </template>
    <template #default>
      <section class="ostatki-pcbd__section" data-testid="OstatkPCBD-Section">
        <OstatkiPCBDTable
          data-testid="OstatkPCBD-Product"
          :entity="state.activeEntity['product']"
          :is-show-in-kit="false"
          :items="state.allProduct"
          :items-count="state.allProductsCount"
          :key-search-text="$tt('tables.product.placeholder')"
          :title="$tt('tables.product.title')"
          :type="ActionEntityTypes.product"
          @clear-item-data="
            () => {
              productStore.clearProduct();
            }
          "
          @click-item="setProduct"
          @dblclick-item="
            (id: number) => openinfoModal(id, EntityTypes.product)
          "
          @pagination-fetch="
            async data => {
              await productStore.getProductRemains(data);
            }
          "
        />
        <OstatkiPCBDTable
          data-testid="OstatkPCBD-Cbed"
          :entity="state.activeEntity['cbed']"
          :is-show-in-kit="true"
          :items="state.allCbed"
          :items-count="state.totalCbedCount"
          :key-search-text="$tt('tables.cbed.placeholder')"
          :relative-data="state.relative"
          :title="$tt('tables.cbed.title')"
          :type="ActionEntityTypes.cbed"
          @clear-item-data="
            () => {
              cbedStore.clearAllCbed();
            }
          "
          @click-item="setCbed"
          @dblclick-item="(id: number) => openinfoModal(id, EntityTypes.cbed)"
          @pagination-fetch="
            async data => {
              await cbedStore.getCbedRemains(data);
            }
          "
        />
        <OstatkiPCBDTable
          data-testid="OstatkPCBD-Detal"
          :entity="state.activeEntity['detal']"
          :is-show-in-kit="true"
          :items="state.allDetal"
          :items-count="state.allDetalCount"
          :key-search-text="$tt('tables.cbed.placeholder')"
          :relative-data="state.relative"
          :title="$tt('tables.detal.title')"
          :type="ActionEntityTypes.detal"
          @clear-item-data="
            () => {
              detalStore.clearDetal();
            }
          "
          @click-item="setDetal"
          @dblclick-item="(id: number) => openinfoModal(id, EntityTypes.detal)"
          @pagination-fetch="
            async data => {
              await detalStore.getDetalRemains(data);
            }
          "
        />
      </section>
      <ModalDetal
        :id="Number(state.parameters.detal)"
        :data-testid="`OstatkPCBD-ModalDetal${state.parameters.detal}`"
        :open="state.show.detal"
        @unmount="state.show.detal = false"
      />
      <ModalCbed
        :id="Number(state.parameters.cbed)"
        :data-testid="`OstatkPCBD-ModalCbed${state.parameters.cbed}`"
        :open="state.show.cbed"
        @unmount="state.show.cbed = false"
      />
      <ModalProduct
        :id="Number(state.parameters.product)"
        :data-testid="`OstatkPCBD-ModalProduct${state.parameters.product}`"
        :open="state.show.product"
        @unmount="state.show.product = false"
      />
      <Loader v-if="state.loader" data-testid="OstatkPCBD-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { reactive, computed } from 'vue';

import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';

import OstatkiPCBDTable from '@/components/Sclad/OstatkPCBD/OstatkiPCBDTable';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import {
  ActionEntityTypes,
  EntityTypes,
  ParentTypeEnum
} from '@pksep/zod-shared';

const cbedStore = useCbedStore();
const productStore = useProductStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();

const state = reactive({
  listDetalIds: [],
  listCbedIds: [],
  activeEntity: {
    product: null,
    cbed: null,
    detal: null
  },
  parameters: {
    cbed: null,
    detal: null,
    product: null
  },
  show: {
    cbed: false,
    detal: false,
    product: false,
    confirmModal: false
  },
  relative: {
    parentType: null,
    parentId: null
  },
  loader: false,
  allDetal: computed(() => detalStore.allDetal),
  allCbed: computed(() => cbedStore.allCbed),
  allProduct: computed(() => productStore.allProduct),
  allDetalCount: computed(() => detalStore.allDetalCount),
  totalCbedCount: computed(() => cbedStore.totalCbedCount),
  allProductsCount: computed(() => productStore.allProductsCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'residuals', true)
  )
});

const openinfoModal = (id: number, entity: EntityTypes): false | void => {
  if (!id) return false;
  state.parameters[entity] = id;
  state.show[entity] = true;
};

const useSet = ({ entity, isActive }) => {
  if (state.activeEntity[entity]?.isActive) {
    state.activeEntity[entity].isPassive = true;
    state.activeEntity[entity].isActive = false;
  } else if (
    state.activeEntity[entity] &&
    !state.activeEntity[entity]?.isActive &&
    !isActive
  ) {
    state.activeEntity[entity].isPassive = false;
    state.activeEntity[entity].isActive = true;
  }
};

const setDetal = ({ item, isActive }) => {
  state.activeEntity['detal'] = {
    id: item.id,
    isActive,
    isPassive: false
  };
  useSet({ entity: 'cbed', isActive });
  if (state.activeEntity['product']?.isActive) {
    state.activeEntity['product'].isPassive = true;
    state.activeEntity['product'].isActive = false;
  }
};

const setCbed = ({ item, isActive }) => {
  state.activeEntity['cbed'] = {
    id: item.id,
    isActive,
    isPassive: false
  };
  state.relative = {
    parentId: item.id,
    parentType: ParentTypeEnum.cbed
  };
  useSet({ entity: 'product', isActive });
  if (
    state.activeEntity['detal']?.isActive ||
    state.activeEntity['detal']?.isPassive
  ) {
    state.activeEntity['detal'].isActive = false;
    state.activeEntity['detal'].isPassive = false;
  }
};

const setProduct = ({ item, isActive }) => {
  state.activeEntity['product'] = {
    id: item.id,
    isActive,
    isPassive: false
  };

  state.relative = {
    parentId: item.id,
    parentType: ParentTypeEnum.product
  };

  if (
    state.activeEntity['cbed']?.isActive ||
    state.activeEntity['cbed']?.isPassive
  ) {
    state.activeEntity['cbed'].isActive = false;
    state.activeEntity['cbed'].isPassive = false;
  }
  if (
    state.activeEntity['detal']?.isActive ||
    state.activeEntity['detal']?.isPassive
  ) {
    state.activeEntity['detal'].isActive = false;
    state.activeEntity['detal'].isPassive = false;
  }
  if (Array.isArray(item.listCbed)) {
    state.listCbedIds = item.listCbed.map(listCbedItem => listCbedItem.id);
  }
  if (Array.isArray(item.listDetal)) {
    state.listDetalIds = item.listDetal.map(listDetalItem => listDetalItem.id);
  }
};
</script>

<style scoped>
.ostatki-pcbd__section {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
</style>
