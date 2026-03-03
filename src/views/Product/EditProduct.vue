<template>
  <Loader v-if="state.loader" />
  <Creator
    :is="ActionEntityTypes.product"
    v-else
    v-model="state.entity"
    route-name="product-edit"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    :store="productStore"
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создание копированием'} изделия`"
    @save="saveProduct"
  />

  <ModalConfirm
    v-if="state.isOpenConfirm"
    :open="state.isOpenConfirm"
    @unmount-close="unmountCloseConfirm"
    @unmount-confirm="updateProduct"
  >
    <template #title>Дезактивация набора</template>

    <template #default>
      При сохранении изделия с отличной спецификацией скомплектованные наборы
      будут деактивированы. Продолжить?
    </template>
  </ModalConfirm>
</template>
<script setup lang="ts">
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute, onBeforeRouteUpdate } from 'vue-router';
import { useProductStore } from '@/stores/product';
import {
  ActionEntityTypes,
  IzdType,
  returnOnlyDifferentListData
} from '@pksep/zod-shared';
import { ModuleInclude } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import Creator from '@/layouts/Creator.vue';
import { useAssembleStore } from '@/stores/assemble';
import ModalConfirm from '@/UI/ModalConfirm.vue';

const productStore = useProductStore();
const route = useRoute();
const router = useRouter();
const assembleStore = useAssembleStore();

const state = reactive({
  id: null,
  loader: false,
  entity: null,
  isOpenConfirm: false,
  dataMedia: [],
  getOneSelectProduct: computed(() => productStore.getOneSelectProduct),
  techProcesses: null,
  formData: null,
  documentsData: [],
  listDetalInitial: [],
  listCbedInitial: [],
  listPokDetInitial: [],
  listMaterialInitial: []
});
const unmountCloseConfirm = (): void => {
  state.isOpenConfirm = false;
  state.formData = null;
};

const updateProduct = async (): Promise<void> => {
  state.loader = true;
  productStore.updateProduct(state.formData).then(() => {
    window.location.reload();
  });

  state.loader = false;
};

const updateForEdit = async (): Promise<void> => {
  state.entity = {
    id: state.getOneSelectProduct.id,
    name: state.getOneSelectProduct.name,
    articl: state.getOneSelectProduct.articl,
    designation: state.getOneSelectProduct.designation,
    responsible: state.getOneSelectProduct.responsibleId,
    description: state.getOneSelectProduct.description,
    parametrs: state.getOneSelectProduct.parametrs,
    characteristic: state.getOneSelectProduct.characteristic,
    attention: state.getOneSelectProduct.attention,
    discontinued: state.getOneSelectProduct.discontinued,
    is_custom: state.getOneSelectProduct.is_custom,
    avaPath: state.getOneSelectProduct.ava_path,
    list: {
      cbed: state.getOneSelectProduct.listCbed,
      detal: state.getOneSelectProduct.listDetal,
      pokDet: state.getOneSelectProduct.listPokDet,
      material: state.getOneSelectProduct.materialList,
      products: state.getOneSelectProduct.products
    },
    documents: state.getOneSelectProduct.documents
  };

  state.listDetalInitial = JSON.parse(
    JSON.stringify(state.getOneSelectProduct.listDetal)
  );
  state.listCbedInitial = JSON.parse(
    JSON.stringify(state.getOneSelectProduct.listCbed)
  );
  state.listPokDetInitial = JSON.parse(
    JSON.stringify(state.getOneSelectProduct.listPokDet)
  );
  state.listMaterialInitial = JSON.parse(
    JSON.stringify(state.getOneSelectProduct.materialList)
  );

  if (route.params.copy == 'false') {
    state.documentsData = state.getOneSelectProduct.documents;

    state.documentsData.forEach(file =>
      state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
    );
    state.id = state.getOneSelectProduct.id;

    const { techProcesses } = await productStore.getOneProductTechProcess(
      state.getOneSelectProduct.id
    );
    if (techProcesses) state.entity.techProcesses = techProcesses;
  }
};

const saveProduct = async (
  formData: FormData,
  done: () => void
): Promise<void> => {
  if (route.params.copy === 'false') {
    const count = await assembleStore.fetchСountActiveKitsById(
      Number(route.params.id),
      IzdType.product
    );
    if (Number(count)) {
      const newListCbed = JSON.parse(formData.get('listCbed') as any);
      const newListDetal = JSON.parse(formData.get('listDetal') as any);
      const newMaterialList = JSON.parse(formData.get('materialList') as any);
      const newListPokDet = JSON.parse(formData.get('listPokDet') as any);

      const differentCbedIds = returnOnlyDifferentListData(
        state.listCbedInitial,
        newListCbed
      );

      const differentDetalIds = returnOnlyDifferentListData(
        state.listDetalInitial,
        newListDetal
      );

      const differentMaterialIds = returnOnlyDifferentListData(
        state.listMaterialInitial,
        newMaterialList
      );

      const differentListPokDetIds = returnOnlyDifferentListData(
        state.listPokDetInitial,
        newListPokDet
      );

      if (
        differentCbedIds?.length ||
        differentDetalIds?.length ||
        differentMaterialIds?.length ||
        differentListPokDetIds?.length
      ) {
        state.isOpenConfirm = true;
        state.loader = false;
        state.formData = formData;
      } else {
        await productStore.updateProduct(formData);
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    } else {
      const res = await productStore.updateProduct(formData);
      if (res) {
        done();
      } else {
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    }
  } else {
    const res = await productStore.createNewProduct(formData);
    done();
    if (res) {
      setTimeout(() => {
        router
          .push({
            name: 'product-edit',
            params: {
              copy: 'false',
              id: res.id
            }
          })
          .then(() => window.location.reload());
      }, 1000);
    } else {
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  }
};

const getProduct = async (id: number): Promise<void> => {
  const res = await productStore.getAllProductById({
    id,
    modelsInclude: [
      ModuleInclude.detal,
      ModuleInclude.product,
      ModuleInclude.document
    ]
  });

  if (!res) {
    router.push({ name: 'not-found' });
    return;
  }

  productStore.setOneProduct(res);
  await updateForEdit();
};

onMounted(async () => {
  if (!route.params?.id) return router.back();
  if (route.params.copy == 'false') state.id = Number(route.params?.id);

  state.loader = true;
  await getProduct(Number(route.params?.id));
  state.loader = false;
});

onBeforeRouteUpdate(async to => {
  await getProduct(Number(to.params.id));
});
</script>
