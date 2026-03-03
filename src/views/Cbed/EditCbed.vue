<template>
  <Loader v-if="state.loader" />
  <Creator
    :is="ActionEntityTypes.cbed"
    v-else
    v-model="state.entity"
    route-name="cbed-edit"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    :store="cbedStore"
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создание копированием'} сборочной единицы`"
    @save="saveCbed"
  />
  <ModalConfirm
    v-if="state.isOpenConfirm"
    :open="state.isOpenConfirm"
    @unmount-close="unmountCloseConfirm"
    @unmount-confirm="updateCbed"
  >
    <template #title>Дезактивация набора</template>

    <template #default>
      При сохранении сборочной единицы с отличной спецификацией скомплектованные
      наборы будут деактивированы. Продолжить?
    </template>
  </ModalConfirm>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import { useCbedStore } from '@/stores/cbed';
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import {
  ActionEntityTypes,
  IzdType,
  ModuleInclude,
  returnOnlyDifferentListData
} from '@pksep/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import Creator from '@/layouts/Creator';
import Loader from '@/UI/Loader.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { useAssembleStore } from '@/stores/assemble';

const router = useRouter();
const route = useRoute();
const cbedStore = useCbedStore();
const assembleStore = useAssembleStore();

const state = reactive({
  id: null,
  loader: false,
  entity: null,
  formData: null,
  documentsData: null,
  isOpenConfirm: false,
  dataMedia: [],
  getOneSelectCbEd: computed(() => cbedStore.getOneSelectCbEd),
  techProcesses: {},
  listDetalInitial: [],
  listCbedInitial: [],
  listPokDetInitial: [],
  listMaterialInitial: []
});

const unmountCloseConfirm = (): void => {
  state.isOpenConfirm = false;
  state.formData = null;
};

const updateCbed = async (): Promise<void> => {
  state.loader = true;
  await cbedStore.updateCbed(state.formData).then(() => {
    window.location.reload();
  });

  state.loader = false;
};

const updateForEdit = async () => {
  state.entity = {
    id: state.getOneSelectCbEd.id,
    name: state.getOneSelectCbEd.name,
    designation: state.getOneSelectCbEd.designation,
    responsible: state.getOneSelectCbEd.responsibleId,
    description: state.getOneSelectCbEd.description,
    parametrs: state.getOneSelectCbEd.parametrs,
    characteristic: state.getOneSelectCbEd.characteristic,
    attention: state.getOneSelectCbEd.attention,
    avaPath: state.getOneSelectCbEd.ava_path,
    discontinued: state.getOneSelectCbEd.discontinued,
    list: {
      cbed: state.getOneSelectCbEd.listCbed,
      detal: state.getOneSelectCbEd.listDetal,
      pokDet: state.getOneSelectCbEd.listPokDet,
      material: state.getOneSelectCbEd.materialList,
      products: state.getOneSelectCbEd.products
    },
    accessory: {
      products: state.getOneSelectCbEd.products,
      cbeds: state.getOneSelectCbEd.cbed
    },
    documents: state.getOneSelectCbEd.documents,
    parentCbeds: state.getOneSelectCbEd.cbed
  };

  state.listDetalInitial = JSON.parse(
    JSON.stringify(state.getOneSelectCbEd.listDetal)
  );
  state.listCbedInitial = JSON.parse(
    JSON.stringify(state.getOneSelectCbEd.listCbed)
  );
  state.listPokDetInitial = JSON.parse(
    JSON.stringify(state.getOneSelectCbEd.listPokDet)
  );
  state.listMaterialInitial = JSON.parse(
    JSON.stringify(state.getOneSelectCbEd.materialList)
  );

  if (route.params.copy == 'false') {
    state.documentsData = state.getOneSelectCbEd.documents;

    state.documentsData.forEach(file =>
      state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
    );
    if (route.params.copy == 'false') state.id = state.getOneSelectCbEd.id;

    const { techProcesses } = await cbedStore.getOneCbedTechProcess(
      state.getOneSelectCbEd.id
    );
    if (techProcesses) state.entity.techProcesses = techProcesses;
  }
};

const saveCbed = async (
  formData: FormData,
  done: () => void
): Promise<void> => {
  if (route.params.copy === 'false') {
    const count = await assembleStore.fetchСountActiveKitsById(
      Number(route.params.id),
      IzdType.cbed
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
        await cbedStore.updateCbed(formData);
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    } else {
      const res = await cbedStore.updateCbed(formData);
      if (res) {
        done();
      } else {
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    }
  } else {
    state.loader = true;
    const res = await cbedStore.createNewCbEd(formData);
    if (res) {
      done();
      setTimeout(() => {
        router
          .push({
            name: 'cbed-edit',
            params: {
              copy: 'false',
              id: res.id
            }
          })
          .then(() => window.location.reload());
      }, 3000);
    }
    state.loader = false;
  }
};

const getCbed = async (id: number): Promise<void> => {
  const res = await cbedStore.getOneCbEdById({
    id: Number(id),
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
  cbedStore.setOneCbed(res);
  await updateForEdit();
};
onMounted(async () => {
  if (!route.params?.id) return router.back();

  state.loader = true;
  await getCbed(Number(route.params?.id));
  state.loader = false;
});

onBeforeRouteUpdate(async to => {
  await getCbed(Number(to.params?.id));
});
</script>
