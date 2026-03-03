<template>
  <Loader v-if="state.loader" />
  <CreatorInstrument
    :is="ActionEntityTypes.instrument"
    v-else
    v-model="state.entity"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создать копирвание'} инструмента или оснастки`"
    @save="saveInstrument"
  />
</template>
<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useInstrumentStore } from '@/stores/instrument';
import { useAuthStore } from '@/stores/auth';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import CreatorInstrument from '@/views/Instrument/CreatorInstrument.vue';
import Loader from '@/UI/Loader.vue';

const route = useRoute();
const router = useRouter();
const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  formData: null,
  itemFiles: null,
  showProvider: false,
  entity: {
    name: '',
    deliveryTime: '',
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
    rootParent: null,
    parent: null,
    equipments: []
  },
  loader: false,
  hashObjet: {},
  showModalFile: false,
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const saveInstrument = async (formData: FormData): Promise<void> => {
  if (route.params.copy === 'false') {
    await instrumentStore.updateNameInstrument(formData);
  } else {
    const res = await instrumentStore.addNameInstrument(formData);
    setTimeout(() => {
      router.push({
        name: 'instrument-edit',
        params: {
          copy: 'false',
          id: res.id
        }
      });
    }, 1000);
  }
};

const checkedUpdate = async (): Promise<void> => {
  state.entity.id = state.getOneNameInstrument.id;

  state.entity.name = state.getOneNameInstrument.name;
  state.entity.deliveryTime = state.getOneNameInstrument.deliveryTime;
  state.entity.mountUsed = state.getOneNameInstrument.mountUsed;
  state.entity.min_remaining = state.getOneNameInstrument.min_remaining;
  state.entity.description = state.getOneNameInstrument.description;
  state.entity.documents = state.getOneNameInstrument.documents;
  state.entity.attention = state.getOneNameInstrument.attention;
  state.entity.responsible = state.getOneNameInstrument.responsible_id;
  state.entity.rootParentId = state.getOneNameInstrument.rootParentId;
  state.entity.parentId = state.getOneNameInstrument.parent?.id;
  state.entity.rootParent = state.getOneNameInstrument.instrumentType;
  state.entity.parent = state.getOneNameInstrument.parent;
  state.entity.providers = state.getOneNameInstrument.companies;
  state.entity.equipments = state.getOneNameInstrument.equipments;
};

onMounted(async () => {
  if (!route.params?.id || !state.hasAccess) return router.back();

  state.loader = true;
  const res = await instrumentStore.fetchOneNameInstrument(+route.params.id);
  if (!res) {
    router.push({ name: 'not-found' });
    return;
  }
  await checkedUpdate();
  state.loader = false;
});
</script>
