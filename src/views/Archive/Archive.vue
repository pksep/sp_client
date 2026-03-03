<template>
  <BasePage class="archive" data-testid="Archive">
    <template #title>Архив</template>

    <template #default>
      <section class="archive__content" data-testid="Archive-Content">
        <CategoriesFilters
          v-model="state.chooseOptions"
          class="archive__categories"
          data-testid="Archive-Content-Category"
          i18n-name="archiveTable.categories"
          :include-category="includeCategory"
        />

        <ArchiveTable
          v-if="state.data !== null"
          class="archive__table"
          data-testid="Archive-Content-Table"
          :data="state.data"
          @unmount-scroll="callPagination"
          @unmount-search="handleSearch"
        />
      </section>

      <Loader v-if="state.loader" data-testid="Archive-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import CategoriesFilters from '@/components/Actions/CategoriesFilters.vue';
import ArchiveTable from '@/components/Archive/ArchiveTable.vue';
import { computed, onMounted, reactive, watch } from 'vue';
import Loader from '@/UI/Loader.vue';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useEquipmentStore } from '@/stores/equipment';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';
import { useMaterialStore } from '@/stores/material';
import { useProductStore } from '@/stores/product';
import { useUsersStore } from '@/stores/users';
import { ActionEntityTypes, FileCategory } from '@pksep/zod-shared';
import { useFilesStore } from '@/stores/documents';
import { $tt } from '@/utils/translate';
import { usePagination } from '@/extensions/use-pagination';

const usersStore = useUsersStore();
const inventaryStore = useInventaryStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const documentStore = useFilesStore();

const state = reactive({
  loader: false,
  data: null,
  parametrs: null,
  chooseOptions: ActionEntityTypes.product
});

const includeCategory = computed(() => [
  ActionEntityTypes.product,
  ActionEntityTypes.cbed,
  ActionEntityTypes.detal,
  ActionEntityTypes.material,
  ActionEntityTypes.user,
  ActionEntityTypes.instrument,
  ActionEntityTypes.equipment,
  ActionEntityTypes.inventary,
  ActionEntityTypes.document
]);

const loadData = async (searchString: string = '') => {
  state.loader = true;

  try {
    switch (state.chooseOptions) {
      case ActionEntityTypes.product:
        await productStore.getAllProductArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [
            { label: 'designation' },
            { label: 'articl' },
            { label: 'name' }
          ],
          placeholder: $tt(`archiveTable.placeholders.${state.chooseOptions}`),
          body: computed(() => productStore.allProduct).value
        };
        break;
      case ActionEntityTypes.cbed:
        await cbedStore.getAllCbedArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'designation' }, { label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.designationAndName`),
          body: computed(() => cbedStore.allCbed).value
        };
        break;
      case ActionEntityTypes.detal:
        await detalStore.getAllDetalsArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'designation' }, { label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.designationAndName`),
          body: computed(() => detalStore.allDetal).value
        };
        break;
      case ActionEntityTypes.material:
        await materialStore.fetchGetArchiveMaterials({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'type' }, { label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.name`),
          body: computed(() => materialStore.getAllMaterials).value
        };
        break;
      case ActionEntityTypes.user:
        await usersStore.getAllUsersArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [
            { label: 'tabel' },
            { label: 'roleName' },
            { label: 'initial' }
          ],
          placeholder: $tt(
            `archiveTable.placeholders.${ActionEntityTypes.user}`
          ),
          body: computed(() => usersStore.getUsers).value
        };
        break;
      case ActionEntityTypes.instrument:
        await instrumentStore.getAllNameInstrumentArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'type' }, { label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.name`),
          body: computed(() => instrumentStore.allInstruments).value
        };
        break;
      case ActionEntityTypes.equipment:
        await equipmentStore.fetchAllEquipmentArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.name`),
          body: computed(() => equipmentStore.allEquipment).value
        };
        break;
      case ActionEntityTypes.inventary:
        await inventaryStore.fetchAllNameInventaryArchive({ searchString });
        state.data = {
          type: state.chooseOptions,
          header: [{ label: 'name' }],
          placeholder: $tt(`archiveTable.placeholders.name`),
          body: computed(() => inventaryStore.getInventary).value
        };
        break;
      case ActionEntityTypes.document:
        await fetchDocuments(searchString);
        break;
      default:
        break;
    }
  } catch (error) {
    console.error('Error loading archive data:', error);
  } finally {
    state.loader = false;
  }
};

const callPagination = (event: Event | null): void => {
  if (
    !event ||
    state.parametrs === null ||
    state.chooseOptions !== ActionEntityTypes.document
  )
    return;
  state.parametrs.callPagination(event);
};

const fetchDocuments = async (searchString: string = ''): Promise<void> => {
  const filesByParams = computed(() => documentStore.filesByParams).value;

  state.parametrs = usePagination({
    type: state.chooseOptions,
    itemsCount: computed(() => documentStore.filesByParamsCount).value,
    itemsLength: filesByParams.length,
    paginationFunction: async ({ page }) => {
      await documentStore._fetchFilesByParams({
        searchString,
        page,
        filterOptions: {
          category: FileCategory.ban,
          typeFile: null
        }
      });
      state.data = {
        type: state.chooseOptions,
        placeholder: $tt(`archiveTable.placeholders.name`),
        header: [
          { label: 'type' },
          { label: 'name' },
          { label: 'updatedAt' },
          { label: 'description' }
        ],
        body: computed(() => documentStore.filesByParams).value
      };
    }
  });
  state.loader = true;
  documentStore.clearAllFiles();
  await state.parametrs.update();
  state.parametrs.updateItemsCount({
    count: computed(() => documentStore.filesByParamsCount).value,
    length: computed(() => documentStore.filesByParams).value.length
  });
  state.loader = false;
};

const handleSearch = (searchString: string): void => {
  loadData(searchString);
};

watch(
  () => state.chooseOptions,
  async () => {
    state.data = null;
    await loadData();
  }
);

onMounted(async () => {
  await loadData();
});
</script>

<style scoped>
.archive__content {
  display: grid;
  grid-template-columns: 236px 1fr;
  gap: 10px;
}

.archive__categories {
  height: max-content;
}

:deep(.archive-table) {
  & th.uni-table__th.uni-table__number {
    width: 68px;
  }
  & td.uni-table__td.uni-table__number {
    text-align: center;
  }
  & th.uni-table__th.uni-table__designation,
  th.uni-table__th.uni-table__type {
    width: 200px;
  }
}

:deep(.archive-table__product) {
  th.uni-table__th.uni-table__articl {
    width: 200px;
  }
  & th.uni-table__th.uni-table__name {
    width: 911px;
  }
}

:deep(.archive-table__cbed),
:deep(.archive-table__detal) {
  & th.uni-table__th.uni-table__name {
    width: 1111x;
  }
}

:deep(.archive-table__material),
:deep(.archive-table__equipment),
:deep(.archive-table__inventary),
:deep(.archive-table__instrument) {
  & th.uni-table__th.uni-table__name {
    width: 1311px;
  }
}

:deep(.archive-table__user) {
  & th.uni-table__th.uni-table__tabel {
    width: 200px;
  }
  & th.uni-table__th.uni-table__roleName {
    width: 300px;
  }
  & th.uni-table__th.uni-table__initial {
    width: 811px;
  }
}

:deep(.archive-table__document) {
  & td.uni-table__td.uni-table__type {
    text-align: center;
  }
  & td.uni-table__td.uni-table__updatedAt {
    text-align: center;
  }
  & th.uni-table__th.uni-table__type {
    width: 150px;
  }

  & th.uni-table__th.uni-table__name {
    width: 593px;
  }
  & th.uni-table__th.uni-table__updatedAt {
    width: 200px;
  }
  & th.uni-table__th.uni-table__description {
    width: 360px;
  }
}
</style>
