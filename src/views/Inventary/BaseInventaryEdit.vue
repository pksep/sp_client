<template>
  <Loader v-if="state.loader" />
  <CreatorInventary
    :is="ActionEntityTypes.inventary"
    v-else
    v-model="state.entity"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создать копирвание'} техники и инвентаря`"
    @save="saveInventary"
  />
</template>
<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute, onBeforeRouteUpdate } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import { showMessage } from '@/utils';
import { useInventaryStore } from '@/stores/inventary';
import CreatorInventary from '@/views/Inventary/CreatorInventary.vue';

const route = useRoute();
const router = useRouter();
const inventaryStore = useInventaryStore();
const authStore = useAuthStore();
const state = reactive({
  formData: null,
  itemFiles: null,
  showProvider: false,
  entity: {
    name: '',
    deliveryTime: 0,
    minRemaining: 0,
    mountUsed: 0,
    description: '',
    id: null,
    documents: [],
    attention: false,
    responsible: null,
    rootParentId: 0,
    parentId: 0,
    providers: [],
    rootParent: null,
    parent: null
  },
  loader: false,
  hashObjet: {},
  showModalFile: false,
  getOneNameInventary: computed(() => inventaryStore.getOneInventary),
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseTech', 'changeEverything')
  )
});

const saveInventary = async (formData: FormData): Promise<void> => {
  if (route.params.copy === 'false') {
    await inventaryStore.fetchUpdateInventary(formData);
    showMessage('', `Техника и инвентарь успешно обновлен`, 's');
  } else {
    const res = await inventaryStore.createNewInventary(formData);
    showMessage('', `Техники и инвентаря успешно создан.`, 's');

    setTimeout(() => {
      router.push({
        name: 'inventary-edit',
        params: {
          copy: 'false',
          id: res.id
        }
      });
    }, 1000);
  }
};

const checkedUpdate = async () => {
  state.entity.id = state.getOneNameInventary.id;

  state.entity.name = state.getOneNameInventary.name;
  state.entity.deliveryTime = state.getOneNameInventary.delivery_time;
  state.entity.minRemaining = state.getOneNameInventary.min_remaining;
  state.entity.mountUsed = state.getOneNameInventary.mount_used;
  state.entity.description = state.getOneNameInventary.description;
  state.entity.documents = state.getOneNameInventary.documents;
  state.entity.attention = state.getOneNameInventary.attention;
  state.entity.responsible = state.getOneNameInventary.responsible_id;
  state.entity.rootParentId = state.getOneNameInventary.parent_t_id;
  state.entity.parentId = state.getOneNameInventary.parent_pt_id;
  state.entity.rootParent = state.getOneNameInventary.parent_type;
  state.entity.parent = state.getOneNameInventary.parent_pt;
  state.entity.providers = state.getOneNameInventary.companies;
};

const getInventory = async (id: number): Promise<void> => {
  const res = await inventaryStore.fetchOneInventary(id);
  if (!res) {
    router.push({ name: 'not-found' });
    return;
  }
  await checkedUpdate();
};

onMounted(async () => {
  if (!route.params?.id || !state.hasAccess) return router.back();

  state.loader = true;
  await getInventory(Number(route.params?.id));
  state.loader = false;
});

onBeforeRouteUpdate(async to => {
  getInventory(Number(to.params?.id));
});
</script>
