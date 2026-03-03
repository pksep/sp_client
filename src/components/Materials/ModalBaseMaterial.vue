<template>
  <BaseModal
    v-model="state.material"
    data-testid="ModalBaseMaterial"
    is-designation-possible-to-edit
    :get-one="props.getOneMaterial"
    :is-disabled="state.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="getListMaterial"
    :open-modal="state.openModal"
    :title
    @response="response"
    @response-add="response"
    @setIgnoreIds="setIgnoreIds"
    @unmount="closeModal"
  >
    <MaterialTableList
      data-testid="ModalBaseMaterial-TableList"
      no-filter
      :default-instans="props.instanMaterial"
      :hidden-ids="state.idsToIgnore"
      :light="props.light"
      @unmount-set="unmountSetMaterial"
    />
  </BaseModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Создать изделие
 * [DiscoveryConditions]:
 * Кликнул на "Комплектация - Добавить" Выбрать "Стандартную или покупную деталь (тип ПД)"
 */
import { reactive, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import BaseModal from '@/layouts/BaseModal.vue';
import MaterialTableList from '@/components/Materials/MaterialTableList.vue';
import type { IModalBaseMaterialProps } from '@/components/Materials/interfaces/interfaces';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import { ModelMaterial } from '@pksep/zod-shared';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const props = withDefaults(defineProps<IModalBaseMaterialProps>(), {
  light: false,
  title: 'Добавление материала'
});

const emits = defineEmits(['respons-material', 'unmount']);

const getListMaterial = computed(() =>
  props.instanMaterial == 2 ? state.pokDetList : state.materialList
);

const state = reactive({
  material: null,
  isDisabled: true,
  isDisabledAdd: true,
  materialList: [],
  pokDetList: [],
  openBanDialog: false,
  openModal: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  ),
  idsToIgnore: []
});

const setIgnoreIds = (newIdsToIgnore: number[]): void => {
  state.idsToIgnore = [...newIdsToIgnore].filter(id => id);
};

const unmountSetMaterial = (
  newMaterial: ModelMaterial,
  type: PaginationTableTypes
): void => {
  if (type === PaginationTableTypes.item) {
    state.material = newMaterial;
    if (props.getOneMaterial) {
      state.isDisabledAdd = false;
    } else {
      state.isDisabled = false;
    }
  }
};

const response = (list): void => {
  emits('respons-material', list);
  if (props.getOneMaterial) {
    state.isDisabledAdd = true;
  } else {
    state.isDisabled = true;
  }
};

const closeModal = (): void => {
  state.openModal = false;
  emits('unmount');
};

onMounted(async () => {
  if (props.listMaterial) {
    for (const item of props.listMaterial) {
      if (item.entries) {
        for (const el of item.entries) {
          if (item.instan == 2) {
            state.pokDetList.push(el);
          } else if (item.instan == 3) {
            state.materialList.push(el);
          }
        }
      } else {
        if (item?.id) {
          await materialStore.fetchGetOneMaterial({
            id: item.id,
            light: true
          });
        }
        if (item.instance_type == 2) {
          state.pokDetList.push(item);
        } else if (item.instance_type == 3 || item.instance_type == 1) {
          state.materialList.push(item);
        }
      }
    }
  }
  const selectedIds = [...state.materialList, ...state.pokDetList].map(
    item => item.id
  );
  state.idsToIgnore = [...selectedIds].filter(id => id);
  state.openModal = true;
});
</script>

<style scoped>
.base-modal {
  width: min-content;
}

:deep(.switch) {
  --white: var(--background-light-color);
  margin-top: 0;
}

:deep(.base-modal__section__tables) {
  display: grid;
  grid-template-columns: initial;
}

:deep(div.tables) {
  gap: 15px;
}

:deep(div.switch) {
  margin-top: 0;
}
</style>
