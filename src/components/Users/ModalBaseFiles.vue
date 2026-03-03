<template>
  <YModal
    class="modal-files right-menu-modal"
    :open="state.openModal"
    @close="handleClose"
  >
    <div class="modal-files-content">
      <h3>База файлов</h3>

      <FileWindow
        in-modal
        :selected-documents="state.modalArrFiles"
        @dbPushFile="dbPushFile"
        @getFilesToClick="getFilesToClick"
        @setFiles="setFiles"
      />
      <div>
        <table v-if="state.modalArrFiles.length > 0" class="table-yui-kit">
          <thead class="table-yui-kit__thead">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored" width="65px">Еи</th>
              <th class="table-yui-kit__th colored" width="150px">Тип</th>
              <th class="table-yui-kit__th colored" width="550px">Выбранное</th>
              <th class="table-yui-kit__th colored" width="50px"></th>
            </tr>
          </thead>
          <tbody class="table-yui-kit__tbody">
            <tr
              v-for="(file, i) of state.modalArrFiles"
              :key="file.id"
              class="table-yui-kit__tr"
            >
              <td class="table-yui-kit__td" width="65px">{{ i + 1 }}</td>
              <td class="table-yui-kit__td" width="150px">{{ file.type }}</td>
              <td class="table-yui-kit__td" width="550px">{{ file.name }}</td>
              <td
                class="table-yui-kit__td table-yui-kit__td_button"
                width="50px"
              >
                <div class="table-yui-kit__delete">
                  <YIcon
                    name="delete-small"
                    :height="24"
                    :width="24"
                    @click="deleteFile(file.id)"
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="base-modal__footer">
        <div class="base-modal__section-button-return">
          <YButton type="outline" @click="handleClose"> Отменить</YButton>
          <YButton @click="returnFileSelectList"> Добавить</YButton>
        </div>
      </div>
    </div>
    <ModalOpenFile
      :open="state.isShowFileModal"
      :parametrs="state.itemFile"
      @unmount-close="unmountCloseModal"
    />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /settings/employee Сотрудники
 * [DiscoveryConditions]:
 * Выбрал пользователя
 * Нажал редактировать
 * Кликнул на столбец "Добавить из базы"
 */

import { random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import FileWindow from '@/components/FileBase/FileWindow.vue';
import { computed, onMounted, onUnmounted, reactive } from 'vue';
import { useFilesStore } from '@/stores/documents';
import { useAuthStore } from '@/stores/auth';
import { IModalBaseFilesEmit } from '@/components/Users/interfaces/interfaces';
import { IModalBaseFilesProps } from '@/components/FileBase/interfaces/interfaces';

const authStore = useAuthStore();
const filesStore = useFilesStore();
const props = withDefaults(defineProps<IModalBaseFilesProps>(), {});
const emit = defineEmits<IModalBaseFilesEmit>();

const state = reactive({
  itemFile: null,
  openModal: false,

  keyWhenModalGenerate: random(10, 99),
  isShowFileModal: false,

  modalArrFiles: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});

const unmountCloseModal = (): void => {
  state.isShowFileModal = false;
};

const handleClose = () => {
  state.openModal = false;

  emit('unmount-close');
};

/**
 * @TODO не определена функция.
 * @date 19.07.2024
 */

const getFilesToClick = (file): void => {
  state.itemFile = file;
};

const setFiles = (files): void => {
  state.modalArrFiles = files;
};

const deleteFile = (id): void => {
  state.modalArrFiles = state.modalArrFiles.filter(file => file.id != id);
};

const dbPushFile = (file): void => {
  if (state.itemFile) {
    state.isShowFileModal = true;
  } else {
    filesStore.fetchFileById(file.id).then(res => {
      state.itemFile = res;
      state.isShowFileModal = true;
    });
  }
};

const returnFileSelectList = (): void => {
  emit('unmount', state.modalArrFiles);
  handleClose();
};

onMounted(async () => {
  if (props.fileArrModal) state.modalArrFiles = props.fileArrModal;
  state.openModal = true;
});

onUnmounted(() => {
  handleClose();
});
</script>

<style scoped>
.modal-files {
  overflow-y: scroll;
  width: 1028px;
  height: 100%;

  & .modal-files-content {
    padding: 30px;

    & > h3 {
      margin: 0 0 10px 0;
    }

    &:after {
      content: '';
      display: block;
      height: 97px;
    }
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
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 7.5px 8px;
  text-align: left;
  max-width: 550px;
}

table.table-yui-kit td.table-yui-kit__td:first-child {
  text-align: center;
}

table.table-yui-kit td.table-yui-kit__td button.button-yui-kit {
  padding: 2px;
}

table.table-yui-kit td.table-yui-kit__td button.button-yui-kit .icon-yui-kit {
  color: var(--color, var(--error-color));
}

table.table-yui-kit th.table-yui-kit__th {
  padding: 10px 8px;
}

.base-modal__footer {
  position: fixed;
  bottom: 0;
  background-color: var(--white);
  padding-bottom: 30px;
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

:deep(.switch-yui-kit-list) {
  --white: var(--background-light-color);
  padding: 0 6px !important;
}

:deep(.select-list-yui-kit__current) {
  --white: var(--background-light-color);
}

.table-yui-kit__delete {
  display: flex;
  justify-content: center;
  color: var(--error-color);
}
</style>
