<template>
  <Loader v-if="state.loader" />
  <CreatorMaterial
    :is="ActionEntityTypes.material"
    v-else
    ref="materialRef"
    v-model="state.entity"
    :action
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создать копирование'} материала`"
    @save="saveMaterial"
  />
</template>
<script setup lang="ts">
import { reactive, computed, onMounted, useTemplateRef } from 'vue';
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import CreatorMaterial from '@/views/Materials/CreatorMaterial.vue';
import { showMessage } from '@/utils';
import Loader from '@/UI/Loader.vue';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const materialStore = useMaterialStore();

const state = reactive({
  formData: null,
  isEditTypeSubtype: false,
  attention: false,
  loader: false,
  entity: {
    name: '',
    deliveryTime: 0,
    mountUsed: '',
    min_remaining: '',
    description: '',
    id: null,
    documents: [],
    attention: false,
    responsible: null,
    rootParentId: 0,
    parentId: 0,
    providers: [],
    unitsMeasurement: [],
    characteristics: null,
    accessory: {},
    typeMaterial: null
  },
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  ),
  getOneMaterial: computed(() => materialStore.getOneMaterial)
});

const action = computed<ActionsEnum>(() => {
  if (route.name === 'material-add') {
    return ActionsEnum.create;
  }

  if (route.params.copy === 'false') {
    return ActionsEnum.update;
  } else {
    return ActionsEnum.copy;
  }
});

const materialRef = useTemplateRef('materialRef');

const saveMaterial = async (formData: FormData): Promise<void> => {
  const res = await materialStore.createNewMaterial(formData);
  if (res) {
    if (route.params.copy === 'false') {
      showMessage('', `Материал успешно обновлен`, 's');
      materialRef.value?.init();
    } else {
      showMessage('', `Материал успешно создан`, 's');

      setTimeout(() => {
        router.push({
          name: 'material-edit',
          params: {
            copy: 'false',
            id: res.id
          }
        });
      }, 1000);
    }
  }
};

const exit = () => router.back();

const checkedUpdate = async (id: number) => {
  state.loader = true;
  state.isEditTypeSubtype = false;
  const material = await materialStore.fetchGetOneMaterial({
    id: id,
    light: true
  });
  state.loader = false;
  if (!material) return exit();

  state.loader = true;
  const includes = await materialStore.getIncludeForMaterial({
    id: material.id,
    includes: ['documents', 'companies', 'detals', 'cbeds', 'products']
  });
  state.loader = false;

  state.entity.id = state.getOneMaterial.id;
  state.entity.name = state.getOneMaterial.name;
  state.entity.description = state.getOneMaterial.description;
  state.entity.parentId = state.getOneMaterial.subtypeMaterial.id;
  state.entity.rootParentId = state.getOneMaterial.typeMaterial.id;
  state.entity.deliveryTime = state.getOneMaterial.deliveryTime;
  state.entity.attention = state.getOneMaterial.attention;
  state.entity.unitsMeasurement = state.getOneMaterial.units_measurement;
  state.entity.characteristics = state.getOneMaterial.characteristics;
  state.entity.typeMaterial = state.getOneMaterial.typeMaterial;

  state.entity.documents = includes.documents;
  state.entity.providers = includes.companies;
  state.entity.accessory = {
    buyers: includes.companies,
    detals: includes.detals,
    cbeds: includes.cbeds,
    products: includes.products
  };
};
/**
 * Показываем характеристику по ключу
 */

const getMaterial = async (id: number): Promise<void> => {
  const res = await materialStore.fetchGetOneMaterial({
    id,
    light: true
  });

  if (!res) {
    router.push({ name: 'not-found' });
    return;
  }

  await checkedUpdate(id);
};
onMounted(async () => {
  if (!route.params?.id || !state.hasAccess) return router.back();

  state.loader = true;
  await getMaterial(Number(route.params?.id));
  state.loader = false;
});

onBeforeRouteUpdate(async to => {
  await getMaterial(Number(to.params?.id));
});
</script>
