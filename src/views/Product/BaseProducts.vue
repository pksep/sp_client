<template>
  <Loader v-if="state.loader" data-testid="BaseProducts-Loader" />
  <BasePage
    class="productsdb"
    data-testid="BaseProducts-Container-MainContainer"
  >
    <template #title>База изделий, сборок и деталей</template>

    <template #default>
      <div
        class="productsdb__header"
        data-testid="BaseProducts-Header-Container"
      >
        <Filter
          data-testid="BaseProducts-Filter-Component"
          add-filter-by-discontinued
          disable-sort-by-own
          @unmount="unmountFilterParams"
        />
      </div>
      <section
        class="productsdb__tables"
        data-testid="BaseProducts-Tables-Container"
      >
        <TableProduct
          data-testid="BaseDetals-Table-Product"
          :filter-params="state.filterParams"
          :status="stateSelect.status.product"
          @unmount-dbl-set="handleModalProduct"
          @unmount-set="setProduct"
        />
        <TableCbed
          data-testid="BaseDetals-Table-Cbed"
          :filter-params="state.filterParams"
          :list-cbed="stateSelect.oneProductListCbed"
          :refetch-data="
            allowRefetch(stateSelect.oneProductListCbed, stateSelect.selected)
          "
          :status="stateSelect.status.cbed"
          @unmount-dbl-set="handleModalCbed"
          @unmount-set="setCbed"
        />
        <TableDetal
          data-testid="BaseDetals-Table-Detal"
          :filter-params="state.filterParams"
          :list-detal="stateSelect.oneProductListDetal"
          :refetch-data="
            allowRefetch(stateSelect.oneProductListDetal, stateSelect.selected)
          "
          :status="stateSelect.status.detal"
          @unmount-dbl-set="handleModalDetal"
          @unmount-set="setDetals"
        />
      </section>
      <div v-if="state.hasAcess" class="productsdb__editing">
        <YButton
          data-testid="BaseProducts-Button-Create"
          size="small"
          type="primary"
          @click="state.dialogOpen = true"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать
        </YButton>
        <YButton
          data-testid="BaseProducts-Button-CreateCopy"
          size="small"
          :disabled="stateSelect.isDisabled"
          @click="createCopy"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать копированием
        </YButton>
        <YButton
          data-testid="BaseProducts-Button-Edit"
          size="small"
          :disabled="stateSelect.isDisabled"
          @click="edit"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="editing" width="16" />
          </template>
          Редактировать
        </YButton>
        <YButton
          data-testid="BaseProducts-Button-Archive"
          size="small"
          :disabled="stateSelect.isDisabled"
          @click="openBanDialog"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Архив
        </YButton>
      </div>
    </template>
  </BasePage>

  <ModalConfirm
    v-if="state.banDialogOpen"
    :open="state.banDialogOpen"
    @unmount-close="unmountCloseConfirm"
    @unmount-confirm="banned"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести в архив “{{ state.selectedItem.name }}”?
      Все, связанные с этой сущностью, наборы будут деактивированы.
    </template>
  </ModalConfirm>
  <YDialog
    v-show="state.dialogOpen"
    class="productsdb-dialog"
    data-testid="BaseProducts-Dialog-CreateOptions"
    height="260px"
    :open="state.dialogOpen"
    @close="state.dialogOpen = false"
  >
    <template v-for="(element, inx) in createDialogElements" :key="inx">
      <RouterLink
        class="productsdb-dialog__link"
        :data-testid="`BaseProducts-CreateLink-${element.icon}`"
        :to="{ name: element.name }"
      >
        <YCard
          class="productsdb-dialog__card"
          :data-testid="`BaseProducts-CreatLink-Card${element.icon}`"
        >
          <YIcon
            class="productsdb-dialog__icon"
            color="var(--primary-color)"
            :data-testid="`BaseProducts-CreatLink-Card${element.icon}`"
            :name="element.icon"
          />
          <span :data-testid="`BaseProducts-CreatLink-Title${element.icon}`">
            {{ element.text }}
          </span>
        </YCard>
      </RouterLink>
    </template>
  </YDialog>
  <ModalDetal
    :id="stateSelect.parametrs.detal"
    data-testid="BaseDetals-Modal-Detal"
    :open="stateSelect.showModal.detal"
    @unmount="closeModal(EntityTypes.detal)"
  />
  <ModalCbed
    :id="stateSelect.parametrs.cbed"
    data-testid="BaseDetals-Modal-Cbed"
    :open="stateSelect.showModal.cbed"
    @unmount="closeModal(EntityTypes.cbed)"
  />
  <ModalProduct
    :id="stateSelect.parametrs.product"
    data-testid="BaseDetals-Modal-Product"
    :open="stateSelect.showModal.product"
    @unmount="closeModal(EntityTypes.product)"
  />
</template>
<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useDetalsSelection } from '@/extensions/use-detals-selection';
import { IStateFilterDetal } from '@/components/BaseDetal/interfaces/interfaces';

import Filter from '@/UI/Filter.vue';
import TableCbed from '@/components/CbEd/TableCbedNew.vue';
import TableDetal from '@/components/BaseDetal/TableDetalNew.vue';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import Loader from '@/UI/Loader.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { EntityTypes } from '@pksep/zod-shared';

import { allowRefetch } from '@/utils/helpers/base-product.utils';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const router = useRouter();

const {
  state: stateSelect,
  setDetals,
  setCbed,
  setProduct,
  handleModalProduct,
  handleModalCbed,
  handleModalDetal,
  closeModal
} = useDetalsSelection();

const createDialogElements = [
  {
    text: 'Изделие',
    icon: 'the-base-of-the-tool',
    name: 'product-add'
  },
  {
    text: 'Сборочную единицу',
    icon: 'base-of-assembly-units',
    name: 'cbed-add'
  },
  {
    text: 'Деталь',
    icon: 'base-detail',
    name: 'detal-add'
  }
];

const editRouteName = {
  detal: 'detal-edit',
  cbed: 'cbed-edit',
  product: 'product-edit'
};

const state = reactive({
  loader: false,
  dialogOpen: false,
  banDialogOpen: false,

  productOperation: [],
  cbedOperation: [],
  detalOperation: [],
  isDisabled: true,

  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false,
    isDiscontinued: false
  },
  selectedItem: {
    id: null,
    name: null,
    type: null
  },
  getAuth: computed(() => authStore.getAuth),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProduct', 'changeEverything')
  )
});

const unmountFilterParams = async (filter: IStateFilterDetal) =>
  (state.filterParams = filter);

watch(
  () => state.filterParams,
  () => {
    stateSelect.selected = null;
    stateSelect.oneProductListCbed = [];
    stateSelect.oneProductListDetal = [];
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    stateSelect.isDisabled = true;
  }
);

const unmountCloseConfirm = (): void => {
  state.banDialogOpen = false;
};

const createCopy = () => {
  const type = stateSelect.selected.type;
  if (stateSelect.status[type] !== 'passive') {
    router.push({
      name: editRouteName[type],
      params: { copy: 'true', id: stateSelect.selected.id }
    });
  }
};

const edit = () => {
  const type = stateSelect.selected.type;
  if (stateSelect.status[type] !== 'passive') {
    router.push({
      name: editRouteName[type],
      params: { copy: 'false', id: stateSelect.selected.id }
    });
  }
};

const openBanDialog = () => {
  state.banDialogOpen = !state.banDialogOpen;
  const type = stateSelect.selected.type;
  if (stateSelect.status[type] === 'active') {
    state.selectedItem = {
      id: stateSelect.selected.id,
      name: stateSelect.selected.name,
      type
    };
  }
};

const banned = async () => {
  const type = state.selectedItem.type;
  switch (type) {
    case EntityTypes.product:
      await productStore.fetchDeleteProduct(state.selectedItem.id);
      await productStore.fetchAllProductOperation();
      break;
    case EntityTypes.cbed:
      await cbedStore.deleteCbedById(state.selectedItem.id);
      await cbedStore.getCbEdOperations();
      break;
    default:
      await detalStore.deleteDetelyId(state.selectedItem.id);
      await detalStore.fetchAllDetalOperation();
      break;
  }
  stateSelect.isDisabled = true;
  state.banDialogOpen = false;
};
</script>

<style scoped>
.productsdb {
  display: grid;
  justify-content: start;
}

:deep(tr.table-yui-kit__tr.passive) {
  background: #f8f8f9;
}

.productsdb__title {
  margin: 8px 0 15px;
  font-size: 18px;
}

.productsdb__tables {
  display: grid;
  grid-template-columns: repeat(3, 0.8fr);
  justify-items: center;
  justify-content: center;
  gap: 10px;
}

.productsdb__editing {
  display: flex;
  gap: 10px;
  margin-top: 10px;
  justify-content: flex-end;
}

.productsdb-dialog__link {
  &:first-child {
    margin-left: 24px;
  }
  &:last-child {
    margin-right: 24px;
  }
}

:deep(.dialog-yui-kit__dialog-content) {
  gap: 20px;
}

.productsdb-dialog__card {
  padding: 50px 30px !important;
  & span {
    max-width: 62px;
    margin-right: 30px;
  }
}

.productsdb-dialog__icon {
  width: 2.85rem;
  height: 2.85rem;
  margin-right: 5px;
}

@media screen and (width<=1000px) {
  .detailsdb__tables {
    grid-template-columns: repeat(1, 0.8fr);
  }
}
</style>
