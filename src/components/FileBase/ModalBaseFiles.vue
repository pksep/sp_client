<template>
  <YModal
    class="modal-files"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @close="handleClose"
  >
    <div
      class="modal-files-content"
      :data-testid="`${props.dataTestid}-Files-Content`"
    >
      <div class="modal-files-main">
        <h3 :data-testid="`${props.dataTestid}-Files-Title`">База файлов</h3>

        <FileWindow
          in-modal
          :data-testid="`${props.dataTestid}-FileWindow`"
          :selected-documents="state.modalArrFiles"
          @dbPushFile="dbPushFile"
          @getFilesToClick="getFilesToClick"
          @setFiles="setFiles"
        />
        <YTableSimple
          v-if="state.modalArrFiles.length > 0"
          class="table-yui-kit"
          :data-testid="`${props.dataTestid}-Table`"
        >
          <thead
            class="table-yui-kit__thead"
            :data-testid="`${props.dataTestid}-Table-Thead`"
          >
            <tr
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
              <th
                class="table-yui-kit__th colored"
                width="65px"
                :data-testid="`${props.dataTestid}-Thead-Number`"
              >
                №
              </th>
              <th
                class="table-yui-kit__th colored"
                width="150px"
                :data-testid="`${props.dataTestid}-Thead-Type`"
              >
                Тип
              </th>
              <th
                class="table-yui-kit__th colored"
                width="550px"
                :data-testid="`${props.dataTestid}-Thead-Name`"
              >
                Выбранное
              </th>
              <th
                class="table-yui-kit__th colored"
                width="50px"
                :data-testid="`${props.dataTestid}-Thead-Remove`"
              ></th>
            </tr>
          </thead>
          <tbody
            class="table-yui-kit__tbody"
            :data-testid="`${props.dataTestid}-Tbody`"
          >
            <tr
              v-for="(file, i) of state.modalArrFiles"
              :key="file.id"
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-Tbody-TableRow${file.id}`"
            >
              <td
                class="table-yui-kit__td"
                width="65px"
                :data-testid="`${props.dataTestid}-Tbody-Number${file.id}`"
              >
                {{ i + 1 }}
              </td>
              <td
                class="table-yui-kit__td"
                width="150px"
                :data-testid="`${props.dataTestid}-Tbody-Type${file.id}`"
              >
                {{ file.type }}
              </td>
              <td
                class="table-yui-kit__td"
                width="550px"
                :data-testid="`${props.dataTestid}-Tbody-Name${file.id}`"
              >
                {{ file.name }}
              </td>
              <td
                class="table-yui-kit__td table-yui-kit__td_button"
                width="50px"
                :data-testid="`${props.dataTestid}-Tbody-Remove${file.id}`"
              >
                <YButton
                  size="small"
                  type="ghost"
                  :data-testid="`${props.dataTestid}-ButtonRemove${file.id}`"
                  @click="deleteFile(file.id)"
                >
                  <YIcon
                    name="delete-small"
                    :data-testid="`${props.dataTestid}-ButtonRemove-Icon${file.id}`"
                  />
                </YButton>
              </td>
            </tr>
          </tbody>
        </YTableSimple>
      </div>
      <div
        class="base-modal__footer"
        :data-testid="`${props.dataTestid}-Footer`"
      >
        <div
          class="base-modal__section-button-return"
          :data-testid="`${props.dataTestid}-Footer-Buttons`"
        >
          <YButton
            type="outline"
            :data-testid="`${props.dataTestid}-FooterButtons-CancelButton`"
            @click="handleClose"
          >
            Отменить</YButton
          >
          <YButton
            :data-testid="`${props.dataTestid}-FooterButtons-AddButton`"
            :disabled="
              JSON.stringify(props.fileArrModal) ===
              JSON.stringify(state.modalArrFiles)
            "
            @click="returnFileSelectList"
          >
            Добавить</YButton
          >
        </div>
      </div>
    </div>
    <ModalOpenFile
      :data-testid="`${props.dataTestid}-ModalOpenFile`"
      :open="state.WhenModalGenerateFileOpenShow"
      :parametrs="state.itemFile"
      @unmount-close="closeModal"
    />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /detal/add Добавление детали
 * [DiscoveryConditions]:
 * Кликнул на столбец "Добавить из базы"
 */

import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import FileWindow from '@/components/FileBase/FileWindow.vue';
import { computed, onMounted, reactive } from 'vue';
import { useFilesStore } from '@/stores/documents';
import { useAuthStore } from '@/stores/auth';
import { IModalBaseFilesProps } from '@/components/FileBase/interfaces/interfaces';

const authStore = useAuthStore();
const filesStore = useFilesStore();
const props = withDefaults(defineProps<IModalBaseFilesProps>(), {
  dataTestid: 'ModalBaseFiles'
});

const emit = defineEmits(['unmount', 'close']);

const state = reactive({
  itemFile: null,
  openModal: false,
  openModalFile: false,

  WhenModalGenerateFileOpenShow: false,

  modalArrFiles: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});

const handleClose = () => {
  state.openModal = false;
  emit('close');
};

/**
 * @TODO не определена функция.
 * @date 19.07.2024
 */

const getFilesToClick = file => {
  state.itemFile = file;
};

const setFiles = files => {
  state.modalArrFiles = files;
};

const deleteFile = id => {
  state.modalArrFiles = state.modalArrFiles.filter(file => file.id != id);
};

const dbPushFile = file => {
  filesStore.fetchFileById(file.id).then(res => {
    state.itemFile = res;
    state.WhenModalGenerateFileOpenShow = true;
  });
};

const closeModal = (): void => {
  state.itemFile = false;
  state.WhenModalGenerateFileOpenShow = false;
};

const returnFileSelectList = () => {
  emit('unmount', state.modalArrFiles);
  handleClose();
};

onMounted(async () => {
  if (props.fileArrModal) state.modalArrFiles = props.fileArrModal;
  state.openModal = true;
});
</script>

<style scoped>
.modal-files h3 {
  margin: 0;
  margin-bottom: 15px;
  font-weight: bold;
  font-size: 20px;
}

.modal-files {
  overflow-y: scroll;
  width: 1028px;
  height: 100%;

  & .modal-files-content {
    padding: 30px;
    display: flex;
    flex-direction: column;
    gap: 30px;
  }

  & :deep(.file-window__switch) {
    padding: 0;
  }

  & :deep(.file-window__table) {
    margin: 0;
  }
}

table.table-yui-kit {
  margin-top: 20px;
  margin-right: 144px;
  overflow: hidden;

  & td.table-yui-kit__td {
    padding: 3px 8px;
    text-align: left;
    max-width: 550px;

    & button.button-yui-kit {
      padding: 2px;

      & .icon-yui-kit {
        color: var(--color, var(--error-color));
      }
    }
  }
}

.base-modal__footer {
  position: sticky;
  bottom: 30px;
  background-color: var(--white);
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  width: 962px;
  border-radius: 5px;
}

.table-base-detal tr {
  height: 65px;
}

.btn-control {
  margin-top: 20px;
  flex-direction: column;
  align-items: flex-end;
}

.btn-control button {
  margin: 2px;
}

table {
  font-size: 14px;
}

:deep(.file-window__filters) {
  justify-content: start;
}

:deep(.switch-yui-kit-list) {
  --white: var(--background-light-color);
  padding: 0 6px !important;
}

:deep(.select-list-yui-kit__current) {
  --white: var(--background-light-color);
}
</style>
