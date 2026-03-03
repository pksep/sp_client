<template>
  <YModal
    class="basefile__modal"
    :open="state.openModal"
    @close="handleClode()"
  >
    <h3 class="basefile__modal-title">Добавление документа</h3>

    <section class="basefile__modal-section">
      <template v-for="(file, index) of state.arrItemsData" :key="file.id">
        <div class="basefile__modal-file">
          <div class="basefile__modal-file__header">
            <h4>Файл <span>№</span>{{ index + 1 }}</h4>

            <YTooltip
              class="basefile__tooltip basefile__tooltip_delete"
              hint="Удалить файл"
              position="top-right"
            >
              <YButton size="small" type="ghost" @click="removeFile(index)">
                <YIcon height="30" name="delete-small" width="28" />
              </YButton>
            </YTooltip>
          </div>

          <div class="basefile__modal-image">
            <div v-if="file.typefile !== 'img'">.{{ file.typename }}</div>
            <template v-else>
              <BaseImage
                class=""
                :alt="file.typename"
                :data-testid="`${props.dataTestid}-FilePreview`"
                :src="file.url"
              />
            </template>
          </div>

          <div class="basefile__modal-inputs">
            <YTextarea
              v-model="state.arrItemsData[index].DescriptionDocument"
              class="initial"
              placeholder="Введите примечание"
            />

            <span class="basefile__modal-inputs__span">
              <label class="basefile__modal-inputs__label" for="base"
                >Главный:
              </label>

              <YCheckbox id="base" v-model="state.arrItemsData[index].ava" />
            </span>

            <span class="basefile__modal-inputs__span">
              <label class="basefile__modal-inputs__label" for="type">
                Тип:
              </label>

              <YDropdown
                id="type"
                class="basefile__dropdown"
                :default-option="state.fileTypeMap['']"
                :options="Object.values(state.fileTypeMap)"
                @change="
                  item => (state.arrItemsData[index].TypeDocument = item)
                "
              />
            </span>

            <span class="basefile__modal-inputs__span">
              <label class="basefile__modal-inputs__label" for="file"
                >Файл:
              </label>

              <YInput
                id="file"
                v-model="state.arrItemsData[index].NameDocument"
                placeholder="Введите наименование"
                type="text"
                hide-clear-button
                required
                :class="
                  state.arrItemsData[index].noUnique
                    ? 'warning pressed'
                    : 'initial'
                "
                :input-message="
                  state.arrItemsData[index].noUnique
                    ? 'Такое наименование уже существует'
                    : 'Введите наименование'
                "
                @update:model-value="checkUniqueName(index)"
              />
            </span>

            <span class="basefile__modal-inputs__span">
              <label class="basefile__modal-inputs__label" for="version"
                >Версия:
              </label>

              <YInputNumber
                id="version"
                v-model="state.arrItemsData[index].VersionDocument"
                class="initial basefile__modal-inputs__number"
                min="1"
              />
            </span>
          </div>
        </div>
      </template>
    </section>
    <div v-if="state.hasAcess" class="basefile__modal-btns">
      <YButton class="cancel-btn" type="outline" @click="handleClode()">
        Отменить
      </YButton>
      <YButton
        class="upload-btn"
        @click="
          async () => {
            await addFiles();
          }
        "
      >
        Загрузить все файлы
      </YButton>
    </div>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /employee
 * [DiscoveryConditions]:
 * Выбрал сотрудника
 * Кликнул на 'Прикрепить документ'
 */

import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useFilesStore } from '@/stores/documents';
import { IModalAddFileProps } from '@/components/FileBase/interfaces/interfaces';
import { FileType, photoPreloadUrl } from '@pksep/zod-shared';
import { debounce } from 'lodash';
import { showMessage } from '@/utils';
import { IModalAddFileEmit } from '@/components/FileBase/interfaces/interfaces';
import base64ToFile from '@/utils/file/base64-to-file';
import { toRaw } from 'vue';
import getChangedNameFile from '@/utils/file/get-changed-name-file';
import cacheedDecorator from '@/utils/cache/cached-decorator';
import BaseImage from '@/UI/Files/BaseImage.vue';

const filesStore = useFilesStore();
const authStore = useAuthStore();

const emit = defineEmits<IModalAddFileEmit>();
const props = withDefaults(defineProps<IModalAddFileProps>(), {});

const state = reactive({
  fileTypeMap: {
    ['']: 'Изменить тип',
    [FileType.MD]: 'Медиа (тип МД)',
    [FileType.KD]: 'Конструкторская документация (тип КД)',
    [FileType.CHZ]: 'Чертежи (тип ЧЖ)',
    [FileType.DXF]: 'DXF',
    [FileType.SD]: 'Сопутствующие документы (тип СД)'
  },
  openModal: false,
  arrItemsFile: [],
  arrItemsData: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});
const cachedCheckNameUniq = cacheedDecorator(filesStore.checkNameUniq);

const checkUniqueName = debounce(async (index: number): Promise<void> => {
  const currentFile =
    state.arrItemsData[index].NameDocument +
    '.' +
    state.arrItemsData[index].extension;

  const id = Number(await cachedCheckNameUniq(currentFile));

  const isDuplicate =
    state.arrItemsData.filter(
      file => file.NameDocument + '.' + file.extension === currentFile
    ).length > 1;

  state.arrItemsData[index].noUnique = id !== 0 || isDuplicate;
  state.arrItemsData[index] = JSON.parse(
    JSON.stringify(state.arrItemsData[index])
  );
}, 300);

const addFiles = async (): Promise<void> => {
  if (state.arrItemsData.some(f => f.noUnique)) {
    showMessage('', 'Файл с таким именем уже существует', 'w');
    return;
  }
  if (state.arrItemsData.some(f => f.NameDocument.length < 3)) {
    showMessage('', 'Имя файла должно быть длинее 3-символов', 'w');
    return;
  }
  const invalidChars = new RegExp('[/:*?"<>|+]');
  if (state.arrItemsFile.some(f => invalidChars.test(f.NameDocument))) {
    showMessage(
      '',
      'Имя файла содержит недопустимые символы: / : * ? " < > | +',
      'w'
    );
    return;
  }
  const formData = new FormData();
  const dataArr = [];

  for (const inx in state.arrItemsData) {
    const currentFileItem = state.arrItemsData[inx];

    const newName: string =
      currentFileItem.NameDocument + '.' + currentFileItem.extension;

    if (currentFileItem.typefile === 'img') {
      const base64String = currentFileItem.url.split(',')[1];

      const newFile = base64ToFile(base64String, newName);
      formData.append('document', newFile);
    } else {
      const file = getChangedNameFile(currentFileItem.file, newName);
      formData.append('document', file);
    }

    if (currentFileItem.TypeDocument) {
      currentFileItem.TypeDocument = Object.keys(state.fileTypeMap).find(
        key => state.fileTypeMap[key] === currentFileItem.TypeDocument
      );
    }

    dataArr.push({
      type: currentFileItem.TypeDocument,
      version: currentFileItem.VersionDocument,
      description: currentFileItem.DescriptionDocument,
      name: currentFileItem.NameDocument,
      newVersion: currentFileItem.newVersion,
      ava: currentFileItem.ava
    });
  }

  formData.append('docs', JSON.stringify(dataArr));

  const res = await filesStore.pushDocuments(formData);
  emit('unmount', res);
  handleClode();
};

const removeFile = (index: number): void => {
  state.arrItemsData.splice(index, 1);
  if (!state.arrItemsData.length) handleClode();
};

const handleClode = (): void => {
  state.openModal = false;
  emit('unmount-close');
};

onMounted(async () => {
  state.openModal = true;

  const arr = props.parametrs;
  const files = structuredClone(toRaw(props.parametrs));
  for (const doc of arr) {
    const index = arr.indexOf(doc);

    arr[index].noUnique = (await cachedCheckNameUniq(doc.name)) !== 0;
    photoPreloadUrl(doc, res => {
      arr[index].VersionDocument = 1;
      arr[index].DescriptionDocument = '';
      arr[index].typefile = res.type;
      arr[index].NameDocument = files[index].name.split('.')[0];
      arr[index].extension = files[index].name.split('.')[1];
      arr[index].file = files[index];

      if (res.type == 'img') {
        arr[index].url = res.url;
      } else {
        arr[index].typename = res.typename;
      }
      state.arrItemsData.push(...[arr[index]]);
      state.arrItemsFile.push(...[files[index]]);
    });
  }
});
</script>

<style scoped>
.basefile__modal {
  width: 953px;
  min-height: 100vh;
  overflow-y: scroll;
  overflow-x: hidden;
}

:deep(.modal-yui-kit__modal-content) {
  padding: 30px;
}

.basefile__modal-section {
  display: grid;
  min-height: calc(100vh - 190px);
  gap: 20px;
}

.basefile__modal-title {
  font-size: 20px;
  font-weight: bold;
  margin-top: 0;
  margin-bottom: 20px;
}

.basefile__modal-file__header {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  align-items: center;
  grid-area: a;
}
.basefile__modal-file__header h4 {
  color: var(--primary-color);
  font-size: 20px;
  margin: 0;
}
.basefile__modal-file__header h4 span {
  font-family: sans-serif;
}

.basefile__modal-file__header .basefile__tooltip {
  justify-self: end;
}

.basefile__modal-file__header .button-yui-kit {
  justify-self: end;
  padding: 0;
  transform: translateY(-5px);
  min-height: 24px;
  transition: all 0.2 ease;
}

.basefile__modal-file__header .button-yui-kit .icon-yui-kit {
  color: var(--text-light-color);
}
.basefile__modal-file__header .button-yui-kit .icon-yui-kit:hover {
  background-color: transparent;
}

.basefile__modal-file__header .button-yui-kit .icon-yui-kit:hover {
  color: var(--error-color);
}
:deep(.dropdown-yui-kit__text) {
  padding: 11.5px 0;
}

.basefile__modal-file {
  display: grid;
  background: var(--primary-hover-light-color);
  align-self: start;
  padding: 25px;
  border-radius: 15px;
  grid-template-columns: 35fr 65fr;
  column-gap: 20px;
  row-gap: 12px;
  grid-template-areas:
    'a a'
    'b c';
}

.basefile__modal-image {
  grid-area: b;
  border-radius: 15px;
  overflow: hidden;
  background-image: url('@/assets/img/transparent.png');
  place-items: center;
  height: 389px;
}

.basefile__modal-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: flex;
  justify-content: center;
  align-content: center;
}

.basefile__modal-image div {
  width: 100%;
  height: 100%;
  color: var(--primary-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 53.96px;
}

.basefile__modal-inputs {
  display: grid;
  grid-area: c;
  margin-bottom: 59px;
  gap: 15px;
}

.basefile__modal-inputs .basefile__modal-inputs__span {
  display: grid;
  grid-template-columns: 0.5fr 1fr;
  align-items: center;
  justify-items: start;
}

.basefile__modal-inputs .basefile__modal-inputs__label {
  margin: 0;
  font-size: 16px;
  font-weight: normal;
  color: var(--text-neutral-color);
}

.basefile__modal-btns {
  display: grid;
  place-content: center;
  align-self: end;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
}

.basefile__modal-btns .cancel-btn {
  width: 150px;
  height: 50px;
  justify-content: center;
}
.basefile__modal-btns .upload-btn {
  width: 200px;
  height: 50px;
  justify-content: center;
}
.select-list-yui-kit {
  --width: 100%;
}

.select-list-yui-kit :deep(.select-list-yui-kit__list) {
  width: 354px;
}

:deep(.select-list-yui-kit__current) {
  font-size: 14px;
}
:deep(.select-list-yui-kit__item) {
  font-size: 14px;
}

:deep(fieldset.basefile__modal-inputs__number) {
  width: 100%;
}

:deep(fieldset.input-yui-kit) {
  margin: 0;
}

:deep(#file) {
  width: 100%;
}

.basefile__dropdown {
  --select-list-gap: 5px;
}
</style>
