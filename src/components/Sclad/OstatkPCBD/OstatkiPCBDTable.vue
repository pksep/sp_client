<template>
  <div class="ostatkipcbd-table" :data-testid="props.dataTestid">
    <Loader v-if="state.loader" data-testid="OstatkiPCBDTable-Loader" />
    <h3 class="ostatkipcbd-table__title" data-testid="OstatkiPCBDTable-Title">
      {{ props.title }}
    </h3>
    <YTableNew
      class="ostatkipcbd-table__table"
      is-show-vertical-scroll
      :data-testid="`${props.dataTestid}-Table`"
      @unmount-scroll="callPagination"
    >
      <template #head>
        <YHeadTableRowNew data-testid="OstatkiPCBDTable-Header-Thead">
          <template
            v-for="item of state.ostatkiTableItems.header"
            :key="item.label"
          >
            <YTableTh
              v-if="item.show === props.isShowInKit || item.show === 'both'"
              :class="`${transformToClasses(item.label, ['ostatki', 'table'])}`"
              :data-testid="`DeficitCbed-TableHeader-${toPascalCase(item.label)}`"
            >
              {{ $tt(item.label) }}
            </YTableTh>
          </template>
        </YHeadTableRowNew>
      </template>
      <template #search>
        <YSearch
          v-model="state.searchString"
          data-testid="OstatkiPCBDTable-SearchInput"
          show-history
          :placeholder="props.keySearchText"
          @choosed="search"
          @enter="search"
        />
      </template>
      <template #body>
        <YTableRowNew
          v-for="item in props.items"
          :key="item.id"
          :class="{
            passive: props.entity?.id === item.id && props.entity?.isPassive
          }"
          :data-testid="`OstatkiPCBDTable-Row${item.id}`"
          :type="
            props.entity?.id === item.id && props.entity?.isActive && 'selected'
          "
          @click="setItem({ item })"
          @dblclick="emits('dblclickItem', item.id)"
        >
          <YTableTd
            v-if="!props.isShowInKit"
            data-testid="OstatkiPCBDTable-Row-Designation"
          >
            {{ item.designation }}
          </YTableTd>
          <YTableTd
            v-if="!props.isShowInKit"
            data-testid="OstatkiPCBDTable-Row-Article"
          >
            {{ item.articl }}
          </YTableTd>
          <YTableTd v-else data-testid="OstatkiPCBDTable-Row-Designation">
            {{ item.designation }}
          </YTableTd>
          <YTableTd data-testid="OstatkiPCBDTable-Row-Name">
            {{ item.name }}
            <AlertTriangle v-if="item?.attention" :text="item?.description" />
            <DiscontinuedIcon v-if="item.discontinued" />
          </YTableTd>
          <YTableTd
            class="ostatkipcbd-table__body-center"
            data-testid="OstatkiPCBDTable-Row-Stock"
          >
            {{ item.quantity }}
          </YTableTd>
          <YTableTd
            class="ostatkipcbd-table__body-center"
            data-testid="OstatkiPCBDTable-Row-PlannedArrival"
          >
            {{ item.production_ordered }}
          </YTableTd>
          <YTableTd
            v-if="props.isShowInKit"
            class="ostatkipcbd-table__body-center"
            data-testid="OstatkiPCBDTable-Row-InKits"
          >
            {{ item.in_kit }}
          </YTableTd>
        </YTableRowNew>
      </template>
    </YTableNew>
  </div>
</template>
<script setup lang="ts">
import { reactive, onMounted, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { toPascalCase } from '@/utils';
import { transformToClasses } from '@/utils/translate';
import { ostatkiTableItems } from './ostatki-pcbd-data';
import type {
  IOstatkiPCBDTableProps,
  IOstatkiPCBDTableEmits
} from '@/components/Sclad/OstatkPCBD/interfaces/interfaces';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { ActionEntityTypes, ParentTypeEnum } from '@pksep/zod-shared';

const searchParams = new URLSearchParams(window.location.search);

const emits = defineEmits<IOstatkiPCBDTableEmits>();

const props = withDefaults(defineProps<IOstatkiPCBDTableProps>(), {
  items: () => [],
  itemsCount: 0,
  isShowInKit: false,
  keySearchText: '',
  relativeData: () => ({
    parentType: null,
    parentId: null
  })
});

const state = reactive({
  page: 0,
  activeElement: {
    id: null,
    isActive: false,
    isPassive: false
  },
  relativeData: {
    parentType: null,
    parentId: null
  },
  searchString: '',
  loader: false,
  isScrolling: false,
  listDetalIds: [] as number[],
  listCbedIds: [] as number[],
  ostatkiTableItems
});

watch(
  () => props.relativeData,
  async newVal => {
    const isUpdateData =
      newVal.parentType === ParentTypeEnum.product ||
      (newVal.parentType === ParentTypeEnum.cbed &&
        props.type === ActionEntityTypes.detal) ||
      !newVal.parentId;

    if (isUpdateData) {
      state.loader = true;
      state.searchString = '';
      clearPaginationData();
      state.relativeData = newVal;
      await updateData();
      state.loader = false;
    }
  }
);

const clearPaginationData = () => {
  emits('clearItemData');
  state.page = 0;
};

const setItem = ({ item }) => {
  state.loader = true;

  if (props.entity?.isActive && item.id === props.entity?.id) {
    emits('clickItem', {
      item: { id: null, listCbed: [], listDetal: [] },
      isActive: false
    });
  } else {
    emits('clickItem', { item, isActive: true });
  }
  state.loader = false;
};

watch(
  () => state.searchString,
  async str => {
    state.searchString = str;
  }
);

const search = async (): Promise<void> => {
  state.loader = true;
  clearPaginationData();
  state.listCbedIds = [];
  state.listDetalIds = [];
  await updateData();
  state.loader = false;
};

const updateData = async () => {
  state.loader = true;

  emits('paginationFetch', {
    page: state.page,
    searchString: state.searchString,
    relativeData: state.relativeData
  });
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.page += 1;
  await updateData();
  state.loader = false;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: props.itemsCount,
    itemsLength: props.items.length,
    state: state,
    scrollElement: `.ostatkipcbd-table__tWable`
  });
};

onMounted(async () => {
  if (searchParams.get('type') === props.type) {
    state.searchString = searchParams.get('q') || '';
  }
  clearPaginationData();
  await updateData();
});
</script>
<style scoped>
.ostatkipcbd-table__table {
  margin: 12px;
  margin-top: 0;
  height: calc(100vh - 221px);
}

h3.ostatkipcbd-table__title {
  font-weight: bold;
  margin: 0;
  justify-self: center;
  margin-top: 15px;
  font-size: 16px;
  color: var(--primary-color);
}

td.ostatkipcbd-table__body-center {
  text-align: center;
}

.ostatkipcbd-table {
  background: var(--white);
  display: grid;
  align-content: start;
  gap: 15px;
  border-radius: 5px;
  --th-vertical-padding: 19px;
  --th-horizontal-padding: 6px;
  & th {
    line-height: 100%;
  }
}

.ostatkipcbd-table__table {
  table-layout: fixed;
  & :deep(.table__head) {
    background-color: var(--white);
  }
  & th,
  td {
    overflow-wrap: break-word;
    overflow: hidden;
  }
  & th.ostatki-table__th-designation {
    width: 112px;
  }
  & th.ostatki-table__th-articl {
    width: 100px;
  }
  & th.ostatki-table__th-name {
    width: 175px;
  }
  & th.ostatki-table__th-stock {
    width: 85px;
  }
  & th.ostatki-table__th-plannedArrival {
    width: 70px;
  }
  & th.ostatki-table__th-inKits {
    width: 85px;
  }
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid var(--border-color);
  }
}

.ostatkipcbd-table__table:has(.scroll-wrapper__track_vertical) {
  margin-right: 3px;
}
</style>
