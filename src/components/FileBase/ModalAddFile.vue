<template>
  <YModal
    class="basefile__modal"
    :data-testid="`${props.dataTestid}-Modal`"
    :open="state.openModal"
    @close="closeModal"
  >
    <h3
      class="basefile__modal-title"
      :data-testid="`${props.dataTestid}-Title`"
    >
      Добавление документа
    </h3>
    <section
      class="basefile__modal-section"
      :data-testid="`${props.dataTestid}-Section`"
    >
      <template v-for="(file, index) of state.arrItemsFile" :key="file.id">
        <div
          class="basefile__modal-file"
          :data-testid="`${props.dataTestid}-File`"
        >
          <div
            class="basefile__modal-file__header"
            :data-testid="`${props.dataTestid}-FileHeader`"
          >
            <h4 :data-testid="`${props.dataTestid}-FileNumber`">
              Файл <span>№</span>{{ index + 1 }}
            </h4>

            <YTooltip
              class="modal-add-file__tooltip"
              hint="Удалить файл"
              position="top-right"
            >
              <YButton
                size="small"
                type="ghost"
                :data-testid="`${props.dataTestid}-Button-Delete`"
                @click="removeFile(index)"
              >
                <YIcon
                  height="30"
                  name="delete-small"
                  width="28"
                  :data-testid="`${props.dataTestid}-Icon-Delete`"
                />
              </YButton>
            </YTooltip>
          </div>

          <div
            class="basefile__modal-image"
            :data-testid="`${props.dataTestid}-Image`"
          >
            <template v-if="file.typename === 'pdf'">
              <YPdfPreview
                class="basefile__pdf"
                :src="file.url"
                @click="handleClickOnItem(file)"
                @error="handleErrorPdf(file)"
                @load="handleLoadPdf(file)"
              />

              <YLoader
                v-if="!file?.isLoad && !file?.isError"
                class="basefile__loader"
              />
            </template>

            <template v-else-if="file.typefile === 'img'">
              <BaseImage
                class=""
                :alt="file.typename"
                :data-testid="`${props.dataTestid}-FilePreview`"
                :src="file.url"
                @click="handleClickOnItem(file)"
              />
            </template>

            <div
              v-else
              class="basefile__extension"
              :data-testid="`${props.dataTestid}-FileType`"
            >
              .{{ file.typename }}
            </div>
          </div>

          <div
            class="basefile__modal-inputs"
            :data-testid="`${props.dataTestid}-Inputs`"
          >
            <YTextarea
              v-model="state.arrItemsFile[index].DescriptionDocument"
              class="initial"
              placeholder="Введите примечание"
              :data-testid="`${props.dataTestid}-Textarea-Description`"
            />
            <span
              class="basefile__modal-inputs__span"
              :data-testid="`${props.dataTestid}-InputGroup-Main`"
            >
              <label
                class="basefile__modal-inputs__label"
                for="base"
                :data-testid="`${props.dataTestid}-Label-Main`"
                >Главный:
              </label>

              <YCheckbox
                id="base"
                v-model="state.arrItemsFile[index].ava"
                size="big"
                :data-testid="`${props.dataTestid}-Checkbox-Main`"
              />
            </span>

            <span
              class="basefile__modal-inputs__span"
              :data-testid="`${props.dataTestid}-InputGroup-Version`"
            >
              <label
                class="basefile__modal-inputs__label"
                for="version"
                :data-testid="`${props.dataTestid}-Label-Version`"
                >Версия:
              </label>

              <YInputNumber
                id="version"
                v-model="state.arrItemsFile[index].VersionDocument"
                class="initial basefile__modal-inputs__number"
                min="1"
                :data-testid="`${props.dataTestid}-InputNumber-Version`"
                :disabled="
                  state.arrItemsFile[index].newVersion ||
                  !state.arrItemsFile[index].isUnique
                "
              />
            </span>

            <span
              class="basefile__modal-inputs__span"
              :data-testid="`${props.dataTestid}-InputGroup-FileName`"
            >
              <label
                class="basefile__modal-inputs__label"
                for="file"
                :data-testid="`${props.dataTestid}-Label-FileName`"
                >Файл:
              </label>

              <YInput
                id="file"
                v-model="state.arrItemsFile[index].NameDocument"
                placeholder="Введите наименование"
                type="text"
                required
                :class="
                  !state.arrItemsFile[index].isUnique &&
                  !state.arrItemsFile[index].newVersion
                    ? 'warning'
                    : 'initial'
                "
                :data-testid="`${props.dataTestid}-Input-FileName`"
                :input-message="
                  !state.arrItemsFile[index].newVersion &&
                  !state.arrItemsFile[index].isUnique
                    ? 'Такое наименование уже существует'
                    : 'Введите наименование'
                "
                @update:model-value="checkUniqueName()"
              />
            </span>

            <span
              class="basefile__modal-inputs__span"
              :data-testid="`${props.dataTestid}-InputGroup-Type`"
            >
              <label
                class="basefile__modal-inputs__label"
                for="type"
                :data-testid="`${props.dataTestid}-Label-Type`"
                >Тип:</label
              >
              <YDropdown
                id="type"
                :data-testid="`${props.dataTestid}-Dropdown-Type`"
                :options="Object.values(state.fileTypeMap)"
                @change="
                  item => (state.arrItemsFile[index].TypeDocument = item)
                "
              />
            </span>
            <span
              class="basefile__modal-inputs__span"
              :data-testid="`${props.dataTestid}-InputGroup-NewVersion`"
            >
              <label
                class="basefile__modal-inputs__label"
                for="base"
                :data-testid="`${props.dataTestid}-Label-NewVersion`"
                >Новая версия
              </label>
              <YCheckbox
                id="base"
                v-model="state.arrItemsFile[index].newVersion"
                size="big"
                :data-testid="`${props.dataTestid}-Checkbox-NewVersion`"
                :disabled="state.arrItemsFile[index].isUnique"
                @change="
                  val => {
                    state.arrItemsFile[index].newVersion = val;
                    state.arrItemsFile = [...state.arrItemsFile];
                  }
                "
              />
            </span>
          </div>
        </div>
      </template>
    </section>
    <div
      v-if="state.hasAcess"
      class="basefile__modal-btns"
      :data-testid="`${props.dataTestid}-Buttons`"
    >
      <YButton
        class="cancel-btn"
        type="outline"
        :data-testid="`${props.dataTestid}-Button-Cancel`"
        @click="closeModal"
      >
        Отменить
      </YButton>
      <YTooltip
        position="top-center"
        :hint="overCountLimitFilesLabel"
        :is-can-show="isOverCountLimitFiles"
      >
        <YButton
          class="upload-btn"
          :data-testid="`${props.dataTestid}-Button-Upload`"
          :disabled="isOverCountLimitFiles"
          @click="addFiles"
        >
          Загрузить все файлы
        </YButton>
      </YTooltip>
    </div>
    <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />

    <YSliderModal
      :items="itemsForSlider"
      :open="state.isShowSlideModal"
      @close="unmountCloseModal"
    />
  </YModal>
</template>
<script setup lang="ts">
import { PdfPreview as YPdfPreview } from '@pksep/yui';
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Перенесите сюда файлы или кликните для добавления с вашего компьютера'
 */

import { computed, onMounted, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useFilesStore } from '@/stores/documents';
import { FileType, photoPreloadUrl } from '@pksep/zod-shared';
import { debounce } from 'lodash';
import { showMessage } from '@/utils';
import type { IModalAddFileProps } from '@/components/FileBase/interfaces/interfaces';
import BaseImage from '@/UI/Files/BaseImage.vue';

const filesStore = useFilesStore();
const authStore = useAuthStore();

const emit = defineEmits(['unmount', 'close']);
const props = withDefaults(defineProps<IModalAddFileProps>(), {
  dataTestid: 'modalAddFile'
});

const state = reactive({
  fileTypeMap: {
    ['']: 'Без типа',
    [FileType.MD]: 'Медиа (тип МД)',
    [FileType.KD]: 'Конструкторская документация (тип КД)',
    [FileType.CHZ]: 'Чертежи (тип ЧЖ)',
    [FileType.DXF]: 'DXF',
    [FileType.SD]: 'Сопутствующие документы (тип СД)'
  },
  loader: false,
  urlImg: '',
  imgShow: false,
  openModal: false,
  showDocType: false,
  docType: '',
  arrItemsFile: [],
  selectedItem: null,
  isShowSlideModal: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});

// Кол-во файлов
const countUploadedFiles = computed(() => state.arrItemsFile.length);

// Флаг на проверку верхней границы кол-ва (40) загружамый файлов
const isOverCountLimitFiles = computed(() => countUploadedFiles.value > 40);

const overCountLimitFilesLabel = 'Кол-во загружаемых фалов превышает 40';

const itemsForSlider = computed(() => {
  if (state.selectedItem) {
    return [
      {
        path: state.selectedItem.url,
        file: state.selectedItem.file
      }
    ];
  }

  return [];
});

const unmountCloseModal = (): void => {
  state.isShowSlideModal = false;
};

const handleClickOnItem = (item: { url: string; file: File }): void => {
  state.selectedItem = item;

  state.isShowSlideModal = true;
};

const handleErrorPdf = (file: { isError?: boolean }): void => {
  file.isError = true;
};

const handleLoadPdf = (file: { isLoad?: boolean }): void => {
  file.isLoad = true;
};

const checkUniqueName = debounce(async (): Promise<void> => {
  const fileMap = new Map<string, number[]>();

  state.arrItemsFile.forEach((file, idx) => {
    const fileName = file.NameDocument + '.' + file.extension;

    if (!fileMap.has(fileName)) {
      fileMap.set(fileName, []);
    }
    fileMap.get(fileName)!.push(idx);
  });

  const uniqueNames = Array.from(fileMap.keys());
  const resultsMap = new Map<string, number | boolean>();

  const pormises = [];
  for (const fileName of uniqueNames) {
    const checkFuncPromise = async (): Promise<void> => {
      const id = Number(await filesStore.checkNameUniq(fileName));
      resultsMap.set(fileName, id);
    };

    pormises.push(checkFuncPromise());
  }

  await Promise.all(pormises);

  state.arrItemsFile = state.arrItemsFile.map(file => {
    const fileName = file.NameDocument + '.' + file.extension;

    const indices = fileMap.get(fileName) || [];
    const hasDuplicates = indices.length > 1;
    const id = resultsMap.get(fileName);

    return {
      ...file,
      isUnique: Boolean(!id) && !hasDuplicates,
      isLoad: false,
      isError: false
    };
  });
}, 300);

const addFiles = async (getFormData = 'pushfile') => {
  if (state.arrItemsFile.some(f => !f.isUnique && !f.newVersion)) {
    showMessage('', 'Файл с таким именем уже существует', 'w');
    return;
  }
  if (state.arrItemsFile.some(f => f.NameDocument.length < 3)) {
    showMessage('', 'Имя файла должно быть длинее 3-символов', 'w');
    return;
  }
  state.loader = true;
  const formData = new FormData();
  const dataArr = [];

  for (const inx in state.arrItemsFile) {
    const currentFileItem = state.arrItemsFile[inx];
    formData.append('document', currentFileItem.file || currentFileItem);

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

    if (currentFileItem.newVersion) {
      filesStore.banOneSelectedFileById(currentFileItem.oldProductId);
    }
  }

  // Проверка на верхнюю границу кол-ва загрузки файла
  if (dataArr.length > 40) {
    showMessage('', `Кол-во загружаемых фалов превышает 40`, 'w');
    return;
  }

  formData.append('docs', JSON.stringify(dataArr));

  if (getFormData == 'getfile') {
    emit('unmount', {
      formData
    });

    closeModal();
    return;
  }

  const res = await filesStore.pushDocuments(formData);

  if (!res) {
    showMessage('', 'Произошла ошибка при загрузке файлов', 'e');
    state.loader = false;
    return;
  }

  emit('unmount', {
    files: res,
    type: 'w',
    message: 'Файлы переданы на сервер для обработки'
  });

  filesStore.addFileByParam(res);

  closeModal();
};

const closeModal = (): void => {
  state.loader = false;
  state.openModal = false;
  state.arrItemsFile = [];
  emit('close');
};

const removeFile = (index: number): void => {
  state.arrItemsFile.splice(index, 1);
  if (!state.arrItemsFile.length) closeModal();
};

const mountAddFile = async (): Promise<void> => {
  if (props.parametrs.type == 'create') {
    return;
  }

  if (props.open === undefined) {
    state.openModal = true;
  } else {
    state.openModal = props.open;
  }

  if (state.openModal) {
    const arr = props.parametrs;

    for (const doc of arr) {
      const index = arr.indexOf(doc);
      const oldProductId = await filesStore.checkNameUniq(doc.name);
      arr[index].isUnique = oldProductId !== 0;

      // Оборачиваем в промис, потому что функция photoPreloadUrl использует не callback не отслеживаем
      await new Promise(resolve => {
        photoPreloadUrl(doc, res => {
          const name = doc.name;

          const nameArr = name.split('.');
          if (nameArr.length <= 1) {
            showMessage(
              '',
              `Неверное имя файла. Необходимо расширение для ${name}`,
              'w'
            );
            // завершаем promise
            resolve(1);
            return;
          }

          const lastDotIndex = name.lastIndexOf('.');

          let url = res.type === 'img' ? res.url : undefined;

          if (res.typename === 'pdf') {
            const blob = URL.createObjectURL(doc);
            url = blob;
          }

          const fileItem = {
            file: doc, // сохраняем оригинальный File
            VersionDocument: 1,
            DescriptionDocument: '',
            typefile: res.type,
            NameDocument: name.substring(0, lastDotIndex),
            extension: name.substring(lastDotIndex + 1),
            oldProductId,
            isUnique: oldProductId !== 0,
            url,
            typename: res.type !== 'img' ? res.typename : undefined
          };

          state.arrItemsFile.push(fileItem);
          // завершаем promise
          resolve(1);
        });
      });
    }

    // Если нет никаких файлов - закрываем модальное окно
    if (!state.arrItemsFile.length) {
      emit('close');
      return;
    }

    await checkUniqueName();
  }
};

watch(() => props.open, mountAddFile);

onMounted(mountAddFile);
</script>

<style scoped>
.basefile__modal {
  width: 953px;
  min-height: 100vh;
  overflow-y: scroll;
  overflow-x: hidden;
}

.basefile__modal > :deep(.modal-yui-kit__modal-content) {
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
  h4 {
    color: var(--primary-color);
    font-size: 20px;
    margin: 0;

    & span {
      font-family: sans-serif;
    }
  }

  & .button-yui-kit {
    justify-self: end;
    padding: 0;
    transform: translateY(-5px);
    min-height: 24px;
    & .icon-yui-kit {
      color: var(--text-light-color);
    }
    &:hover {
      background-color: transparent;
      & .icon-yui-kit {
        color: var(--error-color);
      }
    }
  }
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
  & img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: flex;
    justify-content: center;
    align-content: center;
  }

  & div {
    width: 100%;
    height: 100%;
    color: var(--primary-color);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 53.96px;
  }
}

.basefile__modal-image:has(.basefile__loader) {
  position: relative;
}

.basefile__modal-image:has(.basefile__extension) {
  background-image: none;
  background-color: var(--primary-hover-light-color);
}

.basefile__loader {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  z-index: 1;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: var(--primary-hover-light-color);
}

.basefile__modal-inputs {
  display: grid;
  grid-area: c;
  margin-bottom: 59px;
  gap: 15px;
  & .basefile__modal-inputs__span {
    display: grid;
    grid-template-columns: 0.5fr 1fr;
    align-items: center;
    justify-items: start;
  }
  & .basefile__modal-inputs__label {
    margin: 0;
    font-size: 16px;
    font-weight: normal;
    color: var(--text-neutral-color);
  }
}

.basefile__modal-btns {
  position: sticky;
  bottom: 30px;
  width: 100%;
  display: grid;
  place-content: center;
  align-self: end;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 15px;

  & .cancel-btn {
    width: 150px;
    height: 50px;
    justify-content: center;
  }

  & .upload-btn {
    width: 200px;
    height: 50px;
    justify-content: center;
  }
}

.select-list-yui-kit {
  --width: 100%;
  & :deep(.select-list-yui-kit__list) {
    width: 354px;
  }
}

:deep(.select-list-yui-kit__current) {
  font-size: 14px;
}
:deep(.select-list-yui-kit__item) {
  font-size: 14px;
}

:deep(fieldset.basefile__modal-inputs__number) {
  width: 91px;
}

:deep(fieldset.input-yui-kit) {
  margin: 0;
}

:deep(#file) {
  width: 100%;
}

:deep(.modal-yui-kit__modal-content) {
  display: grid;
  gap: 30px;
}

.basefile__pdf {
  width: 100%;
  height: 100%;
}

.modal-add-file__tooltip {
  justify-self: flex-end;
}
</style>
