<template>
  <div>
    <div class="file-window__filters" :data-testid="props.dataTestid">
      <YSwitch
        ref="allFilesLink"
        class="file-window__switch"
        :data-testid="`${props.dataTestid}-Switch`"
        :default-value="state.defaultCategory"
        :items="state.category"
        @change="({ index }) => changeParams('categoryFilter', index)"
      />

      <YDropdown
        class="file-window__dropdown"
        :data-testid="`${props.dataTestid}-Dropdown`"
        :default-option="state.dropdownDefaultValue"
        :options="Object.values(state.fileTypeMap)"
        @change="item => changeParams('typeFile', item)"
      />
    </div>

    <UniTable
      translation-prefix="fileTable"
      :class="['file-window__table-wrapper', { 'in-modal': props.inModal }]"
      :data="state.data"
      :data-testid="`${props.dataTestid}-Table`"
      @unmount-click="getFilesToClick"
      @unmount-dbl-click="dbPushFile"
      @unmount-scroll="callPagination"
      @unmount-search="keySearch"
      @unmount-select="setChecked"
    />

    <YButton
      v-if="props.inModal"
      class="button__add"
      size="small"
      :data-testid="`${props.dataTestid}-AddButton`"
      :disabled="!state.checkedDocuments.size"
      @click="setSelected"
    >
      <YIcon height="16" name="plus16" width="16" />
      Добавить
    </YButton>

    <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
  </div>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useFilesStore } from '@/stores/documents';
import { FileType, FileCategory, ActionEntityTypes } from '@pksep/zod-shared';
import UniTable from '@/UI/UniTable.vue';
import type { IPropsFileWindow } from './interfaces/interfaces';
import { useFileTable } from './extenstions/use-file-table';
import { debounce } from 'lodash';

const filesStore = useFilesStore();

const emits = defineEmits([
  'getFilesToClick',
  'dbPushFile',
  'changeCategoryFilter',
  'setFiles'
]);

const props = withDefaults(defineProps<IPropsFileWindow>(), {
  inModal: false,
  dataTestid: 'FileWindow',
  selectedDocuments: () => []
});

const state = reactive({
  searchData: '',
  targetLink: null,
  searchFileType: '',
  filterOptions: {
    category: null,
    typeFile: null
  },
  fileTypeMap: {
    '': 'Фильтрация по типу',
    [FileType.MD]: 'Медиа (тип МД)',
    [FileType.KD]: 'Конструкторская документация (тип КД)',
    [FileType.CHZ]: 'Чертежи (тип ЧЖ)',
    [FileType.DXF]: 'DXF',
    [FileType.SD]: 'Сопутствующие документы (тип СД)'
  },
  currentParam: '',
  loader: false,
  isScrolling: false,
  currentPage: 0,
  filesByParamsCount: computed(() => filesStore.filesByParamsCount),
  filesByParams: computed(() => filesStore.filesByParams),
  category: ['Все', 'Архив', 'Без связи', 'Без типа'],
  defaultCategory: '0',
  dropdownDefaultValue: '',
  selectedDocuments: [],
  checkedDocuments: new Set(),
  data: {
    type: ActionEntityTypes.document,
    placeholder: 'Поиск по наименованию',
    header: [
      { label: 'number' },
      { label: 'type' },
      { label: 'name' },
      { label: 'date' },
      { label: 'description' }
    ],
    body: []
  }
});

const allFilesLink = ref();

const getFilesToClick = file => {
  const { setActiveStyleClass } = useFileTable(state);
  state.data.body = setActiveStyleClass(state.data.body, file.id);
  emits('getFilesToClick', file);
};

const dbPushFile = file => {
  emits('dbPushFile', file);
};

const updateFilesParams = (): void => {
  const { returnData } = useFileTable(state);
  state.data = { ...state.data, ...returnData };
  if (props.inModal) {
    if (
      state.currentPage === 0 &&
      !state.data.header.find(item => item.label === 'checkbox')
    ) {
      state.data.header = [{ label: 'checkbox' }, ...state.data.header];
    }
    if (state.selectedDocuments.length > 0) {
      const documentsFilter = state.selectedDocuments.map(item => item.id);
      state.data.body = state.data.body.filter(
        item => !documentsFilter.includes(item.id)
      );
    }
  }
};

const fetchFiles = async (filterOptions: {
  typeFile: FileType | null;
  category: FileCategory | null;
}): Promise<void> => {
  await filesStore._fetchFilesByParams({
    searchString: state.searchData,
    page: state.currentPage,
    filterOptions
  });
  updateFilesParams();
};

watch(
  () => filesStore.filesByParams,
  () => {
    updateFilesParams();
  }
);

const debounceFetch = debounce(fetchFiles, 300);

const getType = (item: string): FileType | '' => {
  if (typeof item !== 'string') return '';

  return Object.keys(state.fileTypeMap).find(
    key => state.fileTypeMap[key] === item
  ) as FileType;
};

const getCategory = (index: number): FileCategory | null => {
  if (index === 0) {
    return null;
  }
  return Object.values(FileCategory)[index - 1];
};

const changeParams = async (
  type: 'typeFile' | 'categoryFilter',
  val: string | number
): Promise<void> => {
  if (type === 'typeFile') {
    if (state.filterOptions.category === FileCategory.nonType) {
      state.defaultCategory = state.category[0];
      state.filterOptions.category = getCategory(0);
    }
    state.filterOptions.typeFile = getType(val as string);
    state.dropdownDefaultValue = val as string;
  }

  if (type === 'categoryFilter') {
    const category = getCategory(val as number);
    if (category === FileCategory.nonType) {
      state.dropdownDefaultValue = state.fileTypeMap[''];
      state.filterOptions.typeFile = getType(state.dropdownDefaultValue);
    }
    state.defaultCategory = state.category[val];
    state.filterOptions.category = category;
  }

  emits('changeCategoryFilter', state.filterOptions.category);

  state.checkedDocuments.clear();

  state.loader = true;
  state.currentPage = 0;
  filesStore.clearAllFiles();

  debounceFetch(state.filterOptions);
  state.loader = false;
};

const keySearch = async (str: string): Promise<void> => {
  if (str === state.searchData) return;
  filesStore.clearAllFiles();
  state.searchData = str;
  state.currentPage = 0;
  await fetchFiles(state.filterOptions);
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage++;
  const res = debounceFetch(state.filterOptions);
  state.loader = false;
  return res;
};

const callPagination = (event: Event): void => {
  state.loader = true;
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.filesByParamsCount,
    itemsLength: state.filesByParams.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
  state.loader = false;
};

const setChecked = (files: Set<number>): void => {
  state.checkedDocuments = files;
};

const setSelected = () => {
  const checkedDocuments = [];

  Array.from(state.checkedDocuments).forEach(id => {
    const item = state.data.body.find(item => item.id === id);
    if (item) {
      checkedDocuments.push(item);
    }
  });

  state.data.body = state.data.body.filter(
    doc => !state.checkedDocuments.has(doc.id)
  );

  state.selectedDocuments = [...state.selectedDocuments, ...checkedDocuments];

  emits('setFiles', state.selectedDocuments);
  state.checkedDocuments.clear();
};

watch(
  () => props.selectedDocuments,
  () => {
    state.selectedDocuments = props.selectedDocuments;
  }
);

onMounted(async (): Promise<void> => {
  state.targetLink = allFilesLink.value;
  state.loader = true;
  filesStore.clearAllFiles();
  debounceFetch(state.filterOptions);
  state.loader = false;
  state.selectedDocuments = props.selectedDocuments;
});
</script>

<style scoped>
.file-window__table-wrapper {
  display: grid;
  justify-items: center;
  min-width: calc(100vw - 939px);
  align-items: center;
  align-content: start;
  height: calc(100vh - 350px);
  border-radius: 15px;

  &.in-modal {
    min-width: min-content;
    background-color: var(--background-light-color);
    & :deep(th.uni-table__th.uni-table__name) {
      width: 395px;
    }
  }
}

:deep(.uni-table__table) {
  max-height: calc(100vh - 380px);
  padding: 15px;
  padding-right: 6px;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 8px;
  & th.uni-table__th {
    line-height: 100%;
  }
  & td.uni-table__td {
    overflow-wrap: anywhere;
  }
  & th.uni-table__th.uni-table__number {
    width: 68px;
  }
  & td.uni-table__td.uni-table__number {
    text-align: center;
  }
  & th.uni-table__th.uni-table__type {
    width: 104px;
  }
  & td.uni-table__td.uni-table__type {
    text-align: center;
  }
  & th.uni-table__th.uni-table__name {
    width: 475px;
  }
  & th.uni-table__th.uni-table__date {
    width: 104px;
  }
  & td.uni-table__td.uni-table__date {
    text-align: center;
  }
  & th.uni-table__th.uni-table__description {
    width: 198px;
  }
  & tr.ban.active {
    background-color: var(--ban-active-color);
  }
  & tr.ava.active {
    background-color: #ffebc1;
  }
}

.file-window__switch {
  gap: 6px;
  height: 36px;
  font-size: 14px;
}

:deep(li.switch-yui-kit-item) {
  width: initial;
}

.file-window__filters {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
}

.file-window__dropdown {
  --width: 354px;
  margin-left: 15px;
  font-size: 14px;
}

button.button__add {
  margin-top: 10px;
  margin-left: auto;
}

@media screen and (width <= 1300px) {
  :deep(.uni-table__table) {
    width: calc(100vw - 289px);
  }
}
</style>
