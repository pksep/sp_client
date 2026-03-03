<template>
  <Loader v-if="state.loader" data-testid="EditDetal-Loader" />
  <Creator
    :is="ActionEntityTypes.detal"
    v-else
    v-model="state.entity"
    data-testid="EditDetal"
    route-name="detal-edit"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    :store="detalStore"
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создание копированием'} детали`"
    @save="saveDetal"
  />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, onBeforeMount, reactive } from 'vue';
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { useDetalStore } from '@/stores/detal';
import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes, ModuleInclude } from '@pksep/zod-shared';
import Creator from '@/layouts/Creator.vue';
import { useMaterialStore } from '@/stores/material';
import Loader from '@/UI/Loader.vue';

const state = reactive({
  loader: false,
  entity: {},
  getOneSelectDetal: computed(() => detalStore.getOneSelectDetal),
  material: {
    id: null,
    entity: null,
    show: false,
    key: random(1, 100),
    showInformation: false,
    keyInformation: random(1, 100),
    techProcesses: {}
  }
});

const route = useRoute();
const router = useRouter();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();

const updateForEditDetal = async () => {
  const characteristic = state.getOneSelectDetal.characteristic.map(item => ({
    ...item,
    notEditable: true
  }));
  state.entity = {
    id: state.getOneSelectDetal.id,
    name: state.getOneSelectDetal.name,
    designation: state.getOneSelectDetal.designation,
    description: state.getOneSelectDetal.description,
    responsible: state.getOneSelectDetal.responsibleId,
    attention: state.getOneSelectDetal.attention,
    discontinued: state.getOneSelectDetal.discontinued,
    avaPath: state.getOneSelectDetal.ava_path,
    characteristic: characteristic,
    parametrs: state.getOneSelectDetal.parametrs,
    documents: state.getOneSelectDetal.documents,
    list: {
      material: state.getOneSelectDetal.materialList
    },
    accessory: {
      products: state.getOneSelectDetal.products,
      cbeds: state.getOneSelectDetal.cbed
    },
    matZag: null,
    matZagZam: null
  };

  if (state.getOneSelectDetal.mat_zag) {
    state.entity.matZag = await materialStore.fetchGetOneMaterial({
      id: state.getOneSelectDetal.mat_zag,
      light: true
    });
  }

  state.entity.matZagZam = state.getOneSelectDetal.materials?.find(
    item => item.id === state.getOneSelectDetal.mat_zag_zam
  );

  const { techProcesses } = await detalStore.getOneDetalTechProcess(
    state.getOneSelectDetal.id
  );
  if (techProcesses) state.entity.techProcesses = techProcesses;
};

const saveDetal = async (
  formData: FormData,
  done: () => void
): Promise<void> => {
  const detalFormData = formData;
  if (route.params.copy === 'false') {
    const res = await detalStore.fetchUpdateDetal(detalFormData);
    if (res) {
      done();
    } else {
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  } else {
    const res = await detalStore.createNewDetal(formData);

    if (res) {
      done();
      setTimeout(() => {
        router
          .push({
            name: 'detal-edit',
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

const getDetal = async (id: number): Promise<void> => {
  const res = await detalStore.getOneDetal({
    id: id,
    modelsInclude: [
      ModuleInclude.user,
      ModuleInclude.document,
      ModuleInclude.product,
      ModuleInclude.cbed,
      ModuleInclude.material
    ]
  });

  if (!res) {
    router.push({ name: 'not-found' });
    return;
  }

  detalStore.addOneSelectDetal(res);
  await updateForEditDetal();
};

onBeforeMount(async () => {
  if (!route.params?.id) return router.back();
  state.loader = true;
  await getDetal(Number(route.params.id));
  state.loader = false;
});

onBeforeRouteUpdate(async to => {
  await getDetal(Number(to.params?.id));
});
</script>
