<template>
  <YDialog
    v-if="state.hasAcess"
    class="assign"
    :data-testid="props.dataTestid"
    :open="state.openDialog"
    @close="exitModal"
  >
    <h3 class="assign__heading" data-testid="Assign-Cross-Span">Присвоить</h3>
    <section class="assign__section">
      <template v-for="buttonItem of buttons" :key="buttonItem?.testid">
        <button
          :class="[
            'assign__section-button',
            {
              active: state.show[buttonItem?.testid]
            }
          ]"
          :data-testid="`Assign-Button-${buttonItem.testid}`"
          @click="addingFileTo(buttonItem?.testid)"
        >
          {{ buttonItem.label }}
        </button>
      </template>
    </section>
    <ModalBaseDetal
      v-if="state.show['addingFileToDetal']"
      data-testid="Assign-ModalBaseDetal"
      @unmount="closeModalInformation('addingFileToDetal')"
      @unmount-response-detal="responsDetal"
    />
    <ModalBaseCbed
      v-if="state.show['addingFileToCbed']"
      data-testid="Assign-ModalBaseCbed"
      :get-one="true"
      :open="state.show['addingFileToCbed']"
      @respons-cbed="responsCbed"
      @unmount="closeModalInformation('addingFileToCbed')"
    />
    <ModalAllProduct
      data-testid="Assign-ModalAllProduct"
      :open="state.show['addingFileToProduct']"
      @close="closeModalInformation('addingFileToProduct')"
      @unmount="responsProduct"
    />
    <ModalBaseEquipment
      data-testid="Assign-ModalBaseEquipment"
      :get-one="true"
      :open="state.show['addingFileToEquipment']"
      @unmount-close="closeModalInformation('addingFileToEquipment')"
      @unmount-response="responsEquipment"
    />
    <ModalBaseTools
      data-testid="Assign-ModalBaseTools"
      get-one
      :open="state.show['addingFileToTools']"
      :type-instrument="1"
      @unmount-close="closeModalInformation('addingFileToTools')"
      @unmount-response="responsTools"
    />
    <ModalBaseMaterial
      v-if="state.show['addingFileToMaterial']"
      data-testid="Assign-ModalBaseMaterial"
      :get-one-material="true"
      @respons-material="responsMaterials"
      @unmount="closeModalInformation('addingFileToMaterial')"
    />
    <ModalListCompany
      v-if="state.show['addingFileToCompany']"
      data-testid="Assign-ModalListCompany"
      :default-companies="state.files['companies']"
      @change="responsCompany"
      @unmount="closeModalInformation('addingFileToCompany')"
    />
    <ModalBaseInventary
      data-testid="Assign-ModalBaseInventary"
      :get-one="true"
      :open="state.show['addingFileToInventary']"
      @unmount-close="closeModalInformation('addingFileToInventary')"
      @unmount-response="responsInventary"
    />
    <ModalUsersList
      v-if="state.show['addingFileToUser']"
      data-testid="Assign-ModalUsersList"
      :open-modal="state.show['addingFileToUser']"
      :users-list="state.files['users']?.map(item => item.id)"
      @close="closeModalInformation('addingFileToUser')"
      @unmount="responsUser"
    />
  </YDialog>
</template>
<script setup lang="ts">
import { computed, onBeforeMount, onMounted, reactive, watch } from 'vue';
import { random } from 'lodash';
import { showMessage } from '@/utils/';

import { useAuthStore } from '@/stores/auth';
import { useFilesStore } from '@/stores/documents';
import { useAssignButtons } from '@/extensions/items/use-assign';

import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed.vue';
import ModalBaseTools from '@/components/Instrument/ModalBaseTool.vue';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal.vue';
import ModalBaseInventary from '@/components/Inventary/ModalBaseInventary.vue';
import ModalBaseEquipment from '@/components/Equipment/ModalBaseEquipment.vue';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial.vue';
import ModalAllProduct from '@/components/BaseProduct/ModalAllProduct.vue';
import ModalListCompany from '@/components/Company/ModalListCompany.vue';

import {
  type ModelCbed,
  type ModelDetal,
  type ModelEquipment,
  type ModelInstrument,
  type ModelInventary,
  type ModelProduct,
  type ModelCompany,
  type ModelUser,
  type ModelMaterial,
  type ModelDocuments,
  ModuleIncludeForDocumentEnum
} from '@pksep/zod-shared';
import type { IAssignProps } from '@/components/FileBase/interfaces/interfaces';

const filesStore = useFilesStore();
const authStore = useAuthStore();

const props = withDefaults(defineProps<IAssignProps>(), {});

const emits = defineEmits(['close']);

const files = defineModel<ModelDocuments & { companies: ModelCompany[] }>();

const state = reactive({
  openDialog: false,
  show: {},
  key: {},
  files: [],
  getOneSelectedFile: computed(() => filesStore.getOneSelectedFile),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});

const addingFileTo = (key: string) => {
  state.show[key] = true;
  state.key[key] = random(1, 999);
};

const buttons = useAssignButtons();

const messageTest = 'Файл успешно прикреплен';

const isEqualItems = (arr1: any[], arr2: any[]): boolean => {
  const set = new Set(arr1.map(item => item.id));
  return arr2.some(item1 => set.has(item1.id));
};

const isEqualItem = (arr1: any[], findItem): boolean => {
  if (Array.isArray(arr1)) return arr1.some(item => (item.id = findItem.id));
  return false;
};

const responsDetal = (detals: ModelDetal[]): void => {
  if (!detals || !files.value?.id) return;
  if (isEqualItems(detals, files.value.detals)) {
    showMessage('', 'Документ уже прикреплен к детали(-ям)', 'i');
    exitModal();
    return;
  }
  for (const entity of detals) {
    files.value.detals.push(entity);
    filesStore
      .attachFileByIdToEntity({
        idEntity: entity.id,
        idDocument: files.value?.id,
        typeEntity: ModuleIncludeForDocumentEnum.detal
      })
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const responsCbed = (cbeds: ModelCbed[]): void => {
  if (!cbeds || !files.value?.id) return;
  if (isEqualItems(cbeds, files.value.cbeds)) {
    showMessage('', 'Документ уже прикреплен к сборке(-ам)', 'i');
    exitModal();
    return;
  }
  for (const entity of cbeds) {
    files.value.cbeds.push(entity);
    filesStore
      .attachFileByIdToEntity({
        idEntity: entity.id,
        idDocument: files.value?.id,
        typeEntity: ModuleIncludeForDocumentEnum.cbed
      })
      .then(() => showMessage('', messageTest, 's'));
  }
  state.show[''] = false;
  exitModal();
};

const responsProduct = (product: ModelProduct): void => {
  state.show['addingFileToProduct'] = false;
  if (!product || !files.value?.id) return;
  if (isEqualItem(files.value.products, product)) {
    showMessage('', 'Документ уже прикреплен к изделию(-ям)', 'i');
    exitModal();
    return;
  }
  files.value.products.push(product);
  filesStore
    .attachFileByIdToEntity({
      idEntity: product.id,
      idDocument: files.value?.id,
      typeEntity: ModuleIncludeForDocumentEnum.product
    })
    .then(() => showMessage('', messageTest, 's'));
  exitModal();
};

const responsEquipment = (eq: ModelEquipment[]): void => {
  if (!eq || !files.value?.id) return;
  if (isEqualItem(files.value.equipments, eq[0])) {
    showMessage('', 'Документ уже прикреплен к оборудованию(-ям)', 'i');
    exitModal();
    return;
  }
  files.value.equipments.push(eq[0]);
  filesStore
    .attachFileByIdToEntity({
      idDocument: files.value?.id,
      idEntity: eq[0].id,
      typeEntity: ModuleIncludeForDocumentEnum.equipment
    })
    .then(() => showMessage('', messageTest, 's'));
  exitModal();
};

const responsTools = async (instruments: ModelInstrument[]): Promise<void> => {
  if (!instruments || !files.value?.id) return;
  if (isEqualItem(files.value.instrument, instruments[0])) {
    showMessage('', 'Документ уже прикреплен к интсрументу', 'i');
    exitModal();
    return;
  }
  const documentInsturment = await filesStore.attachFileByIdToEntity({
    idDocument: files.value?.id,
    idEntity: instruments[0].id,
    typeEntity: ModuleIncludeForDocumentEnum.instrument
  });
  if (documentInsturment.length && documentInsturment[0]?.id) {
    filesStore.setOneSelectedFile(documentInsturment[0]);
    files.value.instrument = [
      { ...documentInsturment[0].instrument, name: instruments[0].name }
    ];

    showMessage('', messageTest, 's');
  }
  exitModal();
};

const responsMaterials = (materials: ModelMaterial[]): void => {
  if (!materials || !files.value?.id) return;
  if (isEqualItems(materials, files.value.materials)) {
    exitModal();
    return;
  }
  for (const entity of materials) {
    files.value.materials.push(entity);
    filesStore
      .attachFileByIdToEntity({
        idDocument: files.value?.id,
        idEntity: entity.id,
        typeEntity: ModuleIncludeForDocumentEnum.material
      })
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const responsCompany = async (companies: ModelCompany[]): Promise<void> => {
  if (!companies || !files.value?.id) return;
  if (isEqualItems(companies, files.value.companies)) {
    showMessage('', 'Документ уже прикреплен к компании(-ям)', 'i');
    exitModal();
    return;
  }
  for (const entity of companies) {
    files.value.companies.push(entity);
    const fileFromCompany = await filesStore.attachFileByIdToEntity({
      idDocument: files.value?.id,
      idEntity: entity.id,
      typeEntity: ModuleIncludeForDocumentEnum.company
    });
    if (fileFromCompany[0]) filesStore.setOneSelectedFile(fileFromCompany[0]);
  }
  showMessage('', messageTest, 's');
  exitModal();
};

const responsInventary = (inventary: ModelInventary[]): void => {
  if (!inventary || !files.value?.id) return;
  if (isEqualItem(files.value.inventary, inventary[0])) {
    showMessage('', 'Документ уже прикреплен к инвентарю(-ям)', 'i');
    exitModal();
    return;
  }
  files.value.inventary.push(inventary[0]);
  filesStore
    .attachFileByIdToEntity({
      idEntity: inventary[0].id,
      idDocument: files.value?.id,
      typeEntity: ModuleIncludeForDocumentEnum.inventary
    })
    .then(() => showMessage('', messageTest, 's'));
  exitModal();
};

const responsUser = (users: ModelUser[]): void => {
  if (!users || !files.value?.id) return;
  if (isEqualItems(users, files.value.users)) {
    showMessage('', 'Документ уже прикреплен к пользователю(-ям)', 'i');
    exitModal();
    return;
  }
  for (const entity of users) {
    files.value.users.push(entity);
    filesStore
      .attachFileByIdToEntity({
        idEntity: entity.id,
        idDocument: files.value?.id,
        typeEntity: ModuleIncludeForDocumentEnum.user
      })
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const exitModal = () => {
  state.openDialog = false;
  emits('close', false);
};

const closeModalInformation = (key: string): void => {
  state.show[key] = false;
};

watch(
  () => files.value,
  () => {
    state.files = files.value;
  }
);

onBeforeMount(() => {
  buttons.map(button => {
    state.show[button.testid] = false;
    state.key[button.testid] = false;
  });
});

onMounted(async () => {
  if (!files.value) {
    exitModal();
    return false;
  }
  state.files = files.value;
  state.openDialog = true;
});
</script>

<style scoped>
.assign__heading {
  font-size: 20px;
  text-align: center;
  color: var(--text-black);
  margin: 1em;
}

dialog.assign {
  & :deep(.dialog-yui-kit__dialog-content) {
    display: grid;
    align-items: start;
    align-content: start;
    padding: 40px;
    padding-top: 0;
  }
}

.assign__section {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  justify-content: center;
  align-items: center;
  column-gap: 40px;
  row-gap: 10px;
}

button.assign__section-button {
  background: var(--white);
  font-size: 16px;
  padding: 1.3125em 1.875em;
  border: 0.5px solid;
  border-color: transparent;
  text-align: left;
  border-radius: 15px;
  height: 3.75rem;
  box-shadow: 0px 4px 9.8px 0px #0000000d;
  &:hover,
  &.active,
  &:focus-visible {
    border-color: var(--border-primary-color);
  }
  &:focus-visible,
  &.active {
    border-width: 1px;
  }
}
</style>
