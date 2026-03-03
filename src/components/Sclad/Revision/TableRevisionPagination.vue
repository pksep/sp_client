<template>
  <Loader v-if="state.loader" data-testid="TableRevisionPagination-Loader" />
  <div
    class="revision__table"
    :data-testid="`${props.dataTestid}-Table-Wrapper`"
  >
    <h4 :data-testid="`${props.dataTestid}-Table-Title`">
      {{ $tt('revision.table.quantity') }}: {{ props.totalCount }}
    </h4>
    <YTable
      class="revision__table-pagination"
      :column-count="
        state.revisionTableItems.header[0].include.includes(props.typeObject)
          ? 5
          : state.revisionTableItems.header[1].include.includes(
                props.typeObject
              )
            ? 4
            : 3
      "
      :data-testid="`${props.dataTestid}-Table`"
      @unmount-scroll="callPagination"
    >
      <template #colspan>
        <col
          v-if="
            state.revisionTableItems.header[0].include.includes(
              props.typeObject
            ) || state.revisionTableItems.header[0].include.length === 0
          "
          style="width: 130px"
        />
        <col
          v-if="
            state.revisionTableItems.header[1].include.includes(
              props.typeObject
            ) || state.revisionTableItems.header[1].include.length === 0
          "
          style="width: 115px"
        />
        <col />
        <col style="width: 80px" />
        <col style="width: 115px" />
      </template>

      <template #head>
        <YTableRow data-testid="TableRevisionPagination-TableRow-Columns">
          <template
            v-for="(item, i) in state.revisionTableItems.header"
            :key="item.label"
          >
            <YTableTh
              v-if="
                item.include.includes(props.typeObject) ||
                item.include.length === 0
              "
              :class="`${transformToClasses(item.label, ['revision', 'table'])}`"
              :colspan="state.revisionTableItems.header.length - i <= 1 ? 2 : 1"
              :data-testid="`DeficitCbed-TableHeader-${toPascalCase(item.label)}`"
              :rowspan="state.revisionTableItems.header.length - i >= 2 ? 2 : 1"
            >
              {{ $tt(item.label) }}
            </YTableTh>
          </template>
        </YTableRow>

        <YTableRow data-testid="TableRevisionPagination-TableRow-Header">
          <YTableTh
            class="revision__table-pagination-current blue"
            data-testid="TableRevisionPagination-TableHead-current"
            scope="col"
          >
            {{ $tt('revision.table.current') }}
          </YTableTh>
          <YTableTh
            class="revision__table-pagination-actual blue"
            data-testid="TableRevisionPagination-TableHead-actual"
            scope="col"
          >
            {{ $tt('revision.table.actual') }}
          </YTableTh>
        </YTableRow>
      </template>

      <template #search>
        <YSearch
          v-model="state.searchString"
          data-testid="TableRevisionPagination-SearchInput"
          show-history
          :placeholder="props.searchStringPlaceholder"
          @enter="keySearch"
        />
      </template>

      <template #body>
        <YTableRow
          v-for="item in props.items"
          :key="item.id"
          class="td-row"
          :data-testid="`TableRevisionPagination-TableRow-Item${item.id}`"
          :type="state.activeElements.has(item.id) && 'selected'"
          @click="clickItem(item)"
          @dblclick="setObjectDblClick(item)"
        >
          <YTableTd
            v-if="
              state.revisionTableItems.header[0].include.includes(
                props.typeObject
              ) || state.revisionTableItems.header[0].include.length === 0
            "
            data-testid="TableRevisionPagination-TableData-FactoryNumber"
          >
            {{ item.articl || item.designation }}
          </YTableTd>

          <YTableTd
            v-if="
              state.revisionTableItems.header[1].include.includes(
                props.typeObject
              ) || state.revisionTableItems.header[1].include.length === 0
            "
            data-testid="TableRevisionPagination-TableData-Designation"
          >
            {{ item?.designation }}
          </YTableTd>

          <YTableTd
            v-if="
              state.revisionTableItems.header[2].include.includes(
                props.typeObject
              ) || state.revisionTableItems.header[2].include.length === 0
            "
            class="table__revision-table-td__name"
            data-testid="TableRevisionPagination-TableData-Name"
          >
            {{ item.name }}
            <AlertTriangle v-if="item?.attention" :text="item?.description" />
            <DiscontinuedIcon v-if="item.discontinued" />
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="TableRevisionPagination-TableData-Current"
          >
            {{ item.updateQuantity || item.quantity }}
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="TableRevisionPagination-TableData-Actual"
          >
            <YInputNumber
              class="table-input"
              size="small"
              is-integer
              :min="0"
              :model-value="Number(item.quantity)"
              @click.stop="clickInput(item)"
              @focused.stop="clickItem(item)"
              @keyup.enter="updateQuantity(item, state.tempQuantity)"
              @update:model-value="setValue"
            />
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>
    <YDialog
      class="table__revision-table__dialog"
      data-testid="TableRevisionPagination-ConfirmDialog"
      width="492px"
      :open="state.openDialog"
      @close="state.openDialog = false"
    >
      <h3
        class="table__revision-table__dialog-title"
        data-testid="TableRevisionPagination-ConfirmDialog-Title"
      >
        {{ $tt('revision.dialog.title') }}
      </h3>
      <p
        class="table__revision-table__dialog-paragraph"
        data-testid="TableRevisionPagination-ConfirmDialog-Paragraph"
      >
        {{ $tt('revision.dialog.subtitle') }} {{ state.tempQuantity }}?
      </p>
      <div
        class="table__revision-table__dialog-buttons"
        data-testid="TableRevisionPagination-ConfirmDialog-Buttons"
      >
        <YButton
          data-testid="TableRevisionPagination-ConfirmDialog-Exit"
          size="small"
          type="secondary"
          @click="state.openDialog = false"
          >{{ $tt('dialogButtons.exit') }}</YButton
        >
        <YButton
          data-testid="TableRevisionPagination-ConfirmDialog-Approve"
          size="small"
          type="primary"
          @click="unmountPrompt"
          @keyup.enter="unmountPrompt"
          >{{ $tt('dialogButtons.approve') }}
        </YButton>
      </div>
    </YDialog>
  </div>
</template>
<script setup lang="ts">
import { reactive, onMounted, computed, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useScladStore } from '@/stores/sclad';
import { handleScroll } from '@/utils/pagination';
import { useMaterialStore } from '@/stores/material';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useDetalStore } from '@/stores/detal';
import useRevisionTable from '@/extensions/use-revision-table';
import { useRoute } from 'vue-router';
import { toPascalCase } from '@/utils';
import { transformToClasses } from '@/utils/translate';
import { revisionTableItems } from './revision-items';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { RevisionEntityTypes, GetRemainsDtoZodType } from '@pksep/zod-shared';
import type {
  ITableRevisionPaginationProps,
  IRevisionEmits
} from '@/components/Sclad/Revision/interfaces/interfaces';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { useInstrumentStore } from '@/stores/instrument';
import { useEquipmentStore } from '@/stores/equipment';
import { useInventaryStore } from '@/stores/inventary';

const route = useRoute();

const detalStore = useDetalStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const inventaryStore = useInventaryStore();
const authStore = useAuthStore();
const scladStore = useScladStore();
const props = withDefaults(defineProps<ITableRevisionPaginationProps>(), {
  totalCount: 0,
  items: () => [],
  isTypeChanged: true
});
const emit = defineEmits<IRevisionEmits>();

const state = reactive({
  isScrolling: false,
  openDialog: false,
  activeElements: new Set(),
  updateQuantity: 0,
  tempQuantity: 0,
  selected: null,
  page: 0,
  loader: false,
  revisionTableItems,
  searchString: '',
  userId: computed(() => authStore.getAuth?.id),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'revision', true)
  )
});

const { updateQuantity, unmountPrompt } = useRevisionTable<typeof state>({
  state,
  emit,
  typeObject: props.typeObject
});

watch(
  () => props.typeObject,
  async () => {
    clearPaginationData();
    await updateData();
  }
);

const setValue = (val: number): void => {
  if (!val) {
    state.tempQuantity = 0;
    return;
  }
  state.tempQuantity = Number(val);
};

const clickInput = (item): void => {
  if (state.activeElements.has(item.id)) return;
  clickItem(item);
};

const clearPaginationData = (): void => {
  state.page = 0;
  state.searchString = '';
  scladStore.clearRemains();
  emit('unmount-clear-data');
};

const selectItem = (data: number): void => {
  if (state.activeElements.has(data)) {
    state.activeElements.delete(data);
  } else {
    state.activeElements.clear();
    state.activeElements.add(data);
  }
};

const clickItem = (data): void | false => {
  if (!data.id) return false;
  state.selected = data;
  selectItem(data.id);
  emit('unmount-click', data);
};

const setObjectDblClick = (item): void | false => {
  if (!item.id) return false;
  state.selected = item;
  selectItem(item.id);
  emit('unmount-dbl-click', item);
};

const keySearch = async (str: string): Promise<void> => {
  clearPaginationData();
  if (str !== '') {
    state.searchString = str.trim();
  }
  await updateData();
};

const updateData = async (entityId: number = null): Promise<void> => {
  state.loader = true;
  const paginationData: GetRemainsDtoZodType = {
    page: state.page,
    searchString: state.searchString,
    entityType: props.typeObject,
    entityId: null
  };

  if (entityId) paginationData.entityId = entityId;

  const result = await scladStore.fetchRemainsPagination(paginationData);

  if (props.typeObject === RevisionEntityTypes.detal) {
    detalStore.addDetalPagination(result);
  } else if (props.typeObject === RevisionEntityTypes.product) {
    productStore.addProductsPagination(result);
  } else if (props.typeObject === RevisionEntityTypes.cbed) {
    cbedStore.addAllCbedPagination(result);
  } else if (props.typeObject === RevisionEntityTypes.material) {
    materialStore.pushAllMaterialsPagination(result);
  } else if (props.typeObject === RevisionEntityTypes.instrument) {
    instrumentStore.pushAllInstrumentPagination(result);
  } else if (props.typeObject === RevisionEntityTypes.equipment) {
    equipmentStore.pushAllEquipmentPagination(result);
  } else if (props.typeObject === RevisionEntityTypes.inventary) {
    inventaryStore.pushAllInventaryPagination(result);
  }

  state.loader = false;
};

const paginationFetch = async (): Promise<void> => {
  state.page += 1;
  await updateData();
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: props.totalCount,
    itemsLength: props.items.length,
    state: state,
    scrollElement: '.revision__table-pagination'
  });
};

onMounted(async () => {
  let entityId = null;
  emit('unmount-clear-data');
  if (
    route.params.entityId !== 'null' &&
    route.params.entityType === props.typeObject &&
    !props.isTypeChanged
  )
    entityId = Number(route.params.entityId);

  await updateData(entityId);
});
</script>

<style scoped>
.revision__table {
  display: grid;
  justify-items: center;
  align-content: start;
  background-color: var(--white);
  padding: 12px;
  gap: 10px;

  & h4 {
    color: var(--primary-color);
    margin: 0;
  }
}

.revision__table-pagination {
  height: calc(100vh - 312px);
  --th-vertical-padding: 6.5px;
  --th-horizontal-padding: 8px;

  & th {
    line-height: initial;
  }

  & td {
    --td-vertical-padding: 4.5px;
    word-wrap: break-word;
    font-size: 14px;
  }
}

th.blue {
  color: var(--primary-color);
  --th-vertical-padding: 16px;
}

.table-input {
  --white: var(--primary-hover-light-color);
  width: 100%;

  & :deep(.input-yui-kit__input) {
    padding: 5px 8px !important;
  }
}

.table__revision-table__dialog.dialog-yui-kit {
  --background: var(--white);

  & :deep(.dialog-yui-kit__dialog-content) {
    display: grid;
    gap: 15px;
    justify-items: center;
  }

  h3.table__revision-table__dialog-title {
    font-weight: bold;
    font-size: 20px;
    margin: 0;
    margin-top: 5px;
  }

  p.table__revision-table__dialog-paragraph {
    font-size: 14px;
    font-weight: bold;
    margin: 0;
    margin-bottom: 10px;
    color: var(--text-neutral-color);
  }
}

.table__revision-table__dialog.dialog-yui-kit
  .table__revision-table__dialog-buttons {
  display: grid;
  gap: 10px;
  grid-auto-flow: column;
  margin-bottom: 5px;

  & button.button-yui-kit {
    display: grid;
    width: 170px;
    height: 35px;
    padding: 9px 13px;
    justify-items: center;

    &:first-child {
      --primary-color: #181818;
    }
  }
}

.revision__table-pagination:has(.scroll-wrapper__track_vertical) {
  margin-right: -9px;
  margin-left: 0;
}

.table__revision-table-td__name {
  overflow: hidden;
  overflow-wrap: break-word;
}

.revision__table-pagination-current {
  border-left: 0.5px solid var(--border-color) !important;
}
</style>
