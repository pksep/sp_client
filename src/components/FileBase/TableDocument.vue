<template>
  <div
    v-if="props.documents && props.documents.length"
    class="table-document"
    :data-testid="props.dataTestid"
  >
    <h4
      v-if="props.title"
      class="table-document__title"
      :data-testid="`${props.dataTestid}-Title`"
    >
      {{ props.title }}
    </h4>

    <YTable :data-testid="`${props.dataTestid}-Table`">
      <template #head>
        <YHeadTableRow class="table-document__head-row">
          <YTableTh
            class="table-document__th"
            width="4%"
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
          >
            №
          </YTableTh>

          <YTableTh
            class="table-document__th"
            width="27%"
            :data-testid="`${props.dataTestid}-Thead-Files`"
          >
            Файлы
          </YTableTh>

          <YTableTh
            class="table-document__th"
            width="4%"
            :data-testid="`${props.dataTestid}-Thead-Checkbox`"
          >
            <div
              class="table-document__wrapper"
              :data-testid="`${props.dataTestid}-Checkbox-Wrapper`"
            >
              <YCheckbox
                class="table-document__checkbox"
                size="small"
                :data-testid="`${props.dataTestid}-Checkbox`"
                :disabled="!Object.values(state.checked).length"
                :model-value="getCheckAll(Object.values(state.checked))"
                @change="checkAll"
              />
            </div>
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #body>
        <YTableRow
          v-for="(doc, inx) in props.documents.filter(d => !d.ban)"
          :key="doc.id"
          class="table-document__row"
          :class="{
            ava: doc.ava
          }"
          :data-testid="`${props.dataTestid}-Tbody-TableRow${doc.id}`"
          @click="
            () => {
              props.changeSlide?.(doc.id);
            }
          "
          @dblclick="openDocs(doc)"
        >
          <YTableTd
            class="table-document__td table-document__td_center"
            :data-testid="`${props.dataTestid}-Tbody-Number${doc.id}`"
          >
            {{ inx + 1 }}
          </YTableTd>

          <YTableTd
            class="table-document__td"
            :data-testid="`${props.dataTestid}-Tbody-Name${doc.id}`"
          >
            {{ doc.name }}
          </YTableTd>

          <YTableTd
            class="table-document__td"
            :data-testid="`${props.dataTestid}-Tbody-Checkbox${doc.id}`"
          >
            <div class="table-document__wrapper">
              <YCheckbox
                v-model="state.checked[doc.id]"
                class="table-document__checkbox"
                size="small"
                :data-testid="`${props.dataTestid}-Checkbox${doc.id}`"
                :disabled="!props.enableChange && checkExtenstion(doc.name)"
              />
            </div>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <ModalOpenFile
      editable
      :data-testid="`${props.dataTestid}-OpenFile`"
      :open="state.showModalFiles"
      :parametrs="state.itemFile"
      @unmount-change="updateFile"
      @unmount-close="unmountCloseModal"
    />
    <div
      class="table-document__btns"
      :data-testid="`${props.dataTestid}-Buttons`"
    >
      <YButton
        size="small"
        :data-testid="`${props.dataTestid}-Buttons-ButtonPrint`"
        :disabled="!Object.values(state.checked).includes(true)"
        @click="printDocuments"
      >
        <template v-slot:left-icon>
          <YIcon height="16" name="printer" width="16" />
        </template>
        Печать
      </YButton>
      <YButton
        v-if="props.enableChange"
        size="small"
        :data-testid="`${props.dataTestid}-Buttons-DeleteDoc`"
        :disabled="!Object.values(state.checked).includes(true)"
        @click="deleteDoc"
      >
        <template v-slot:left-icon>
          <YIcon height="16" name="delete-small" width="16" />
        </template>
        Удалить
      </YButton>
    </div>
  </div>
</template>
<script setup lang="ts">
import print from 'print-js';
import { ModelDocuments, photoPreloadUrl } from '@pksep/zod-shared';
import { showMessage } from '@/utils';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';

import { onMounted, reactive, watch } from 'vue';
import type { ITableDocumentProps } from '@/components/FileBase/interfaces/interfaces';
import { ImageExtenstionsEnum } from '@/components/FileBase/enums/enums';
import useFile from '@/extensions/file/use-file';

const { getLoadFile } = useFile();

const props = withDefaults(defineProps<ITableDocumentProps>(), {});

const state = reactive({
  itemFile: null,
  showModalFiles: false,
  allChecked: false,
  checked: {}
});

const emit = defineEmits(['unmount']);

const unmountCloseModal = (): void => {
  state.showModalFiles = false;
};

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  Object.keys(state.checked).map(key => (state.checked[key] = val));
};

const getCheckAll = (arr: boolean[]): boolean =>
  arr.length > 0 && arr.every(val => val);

const checkExtenstion = (name: string): boolean => {
  const extention = name.split('.').pop().toLowerCase();
  return !(extention in ImageExtenstionsEnum) && extention !== 'pdf';
};

const openDocs = (doc: ModelDocuments) => {
  state.itemFile = doc;
  state.showModalFiles = true;
};

const checkFileExists = async (url: string): Promise<boolean> => {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    return response.ok; // Если 200 OK, значит файл доступен
  } catch {
    return false;
  }
};

const updateFile = (document: ModelDocuments) => {
  const documents = props.documents.map(file =>
    file.id === document.id ? document : file
  );
  emit('unmount', [...documents]);
};

const printDocuments = async (): Promise<void> => {
  if (!props.documents?.length) {
    return showMessage('', 'Выберите документ', 'w');
  }

  const imagesArray: string[] = [];
  const docsArray: string[] = [];

  const preloadPromises = props.documents.map(async file => {
    if (!state.checked?.[file.id]) return;

    const responseImage = await getLoadFile(file.path);

    if (!responseImage) return;

    return new Promise<void>(resolve => {
      photoPreloadUrl(
        { name: file.name },
        async res => {
          if (!res) return resolve();

          const fullPath = responseImage;

          // Проверяем доступность файла перед добавлением
          if (!(await checkFileExists(fullPath))) {
            console.warn(`Файл недоступен: ${fullPath}`);
            return resolve();
          }

          if (res.type === 'img') {
            imagesArray.push(fullPath);
          } else if (res.typename === 'pdf') {
            docsArray.push(fullPath);
          }

          resolve();
        },
        true
      );
    });
  });

  await Promise.all(preloadPromises.filter(Boolean)); // Дожидаемся завершения всех проверок

  if (!imagesArray.length && !docsArray.length) {
    return showMessage('', 'Нет объектов для печати', 'w');
  }

  if (imagesArray.length) {
    await new Promise<void>(resolve => {
      print({
        printable: imagesArray,
        type: 'image',
        imageStyle: 'max-height: 95vh; margin-bottom: 10px; max-width: 100%;',
        onLoadingEnd: () => {
          resolve();
        }
      });
    });
  }

  if (docsArray.length) {
    print({
      printable: docsArray,
      type: 'pdf',
      imageStyle: 'max-height: 95vh; margin-bottom: 10px; max-width: 100%;'
    });
  }
};

const deleteDoc = (): void => {
  const filteredFiles = props.documents.filter(doc => !state.checked[doc.id]);
  emit('unmount', [...filteredFiles]);
};

onMounted(async () => {
  if (!props.documents) return false;

  state.whiteDocuments = props.documents;
  for (const doc of props.documents) {
    if (!checkExtenstion(doc.name) || props.enableChange) {
      state.checked[doc.id] = false;
    }
  }
});

watch(
  () => props.documents,
  () => {
    state.checked = {};
    for (const doc of props.documents) {
      if (!checkExtenstion(doc.name) || props.enableChange) {
        state.checked[doc.id] = false;
      }
    }
  }
);
</script>

<style scoped>
.table-document {
  display: grid;
  gap: 10px;
}

.table-document__title {
  font-size: 18px;
  margin: 0;
  font-weight: 400;
  margin-bottom: 5px;
}

.table-document__checkbox {
  margin: 0;
  padding: 0;

  &:hover {
    cursor: pointer;
  }
}

.table-document__btns {
  display: grid;
  grid-auto-flow: column;
  justify-self: end;
  gap: 10px;
}
.table-document__wrapper {
  display: grid;
  justify-content: center;
}

th.table-document__th {
  --th-vertical-padding: 5.5px;
}

.table-document__td {
  --td-vertical-padding: 10.5px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.table-document__td_center {
  text-align: center;
}
</style>
