<template>
  <div>
    <BasePaginationTable
      ref="basePaginationTable"
      title="Сборочная единица (Тип СБ)"
      type="cbed"
      :is-show-responsibleFilter="false"
      :items-length="state.allCbed?.length || 0"
      :light="props.light"
      :list-cbed="props.listCbed"
      :loader="state.loader"
      :refetch-data="props.refetchData"
      :total-items-count="cbedStore.totalCbedCount"
      :with-operations-items-count="state.withOperationsCbedCount.length"
      @clear-all-items-mutation="cbedStore.clearAllCbed()"
      @unmount-pagination="unmountPagination"
    >
      <template v-slot:header>
        <YTableTh
          class="table-cbed__designation"
          data-testid="TableCbed-TableHead-Designation"
        >
          Обозначение
        </YTableTh>
        <YTableTh
          class="table-cbed__name"
          data-testid="TableCbed-TableHead-Name"
        >
          Наименование
        </YTableTh>
      </template>
      <template v-slot:table-body>
        <YTableRow
          v-for="cb in state.allCbed"
          :key="cb"
          :class="['table-yui-kit__tr', activateElement(cb.id)]"
          :data-testid="`TableCbed-TableBody-TableRow${cb.id}`"
          @click="umountSetElements(cb)"
          @dblclick="unmountDbClick(cb)"
        >
          <YTableTd
            class="table-yui-kit__td"
            width="36%"
            :data-testid="`TableCbed-TableBody-Designation${cb.id}`"
          >
            {{ cb.designation }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            width="66%"
            :data-testid="`TableCbed-TableBody-Name${cb.id}`"
          >
            {{ cb.name }}
            <AlertTriangle v-if="cb.attention" :text="cb.description" />
            <DiscontinuedIcon v-if="cb.discontinued" />
          </YTableTd>
        </YTableRow>
      </template>
    </BasePaginationTable>
  </div>
</template>
<script setup lang="ts">
import BasePaginationTable from '@/UI/BasePaginationTable';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { isClientError } from '@pksep/reqi';
import { useCbedStore } from '@/stores/cbed';
import { ITableCbedProps } from '@/components/CbEd/interfaces/interfaces';
import { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { ModelCbed } from '@pksep/zod-shared';
import { IBasePaginationTableNewEmits } from '@/UI/types/pagination-table';
import { useActiveElements } from '@/extensions/use-active-elements';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { showMessage } from '@/utils';

const cbedStore = useCbedStore();

const props = withDefaults(defineProps<ITableCbedProps>(), {
  idsToIgnore: () => [],
  refetchData: true
});

const emits = defineEmits<IBasePaginationTableNewEmits<ModelCbed>>();

const basePaginationTable = ref(null);

const state = reactive({
  withOperationsCbedCount: [],
  allCbed: computed(() =>
    cbedStore.allCbed.filter(item =>
      props.idsToIgnore.length > 0 ? !props.idsToIgnore.includes(item.id) : item
    )
  ),
  unmountPaginationData: null,
  loader: false
});

const { entity, activateElement } = useActiveElements(props);

watch(
  () => props.filterParams,
  async () => {
    basePaginationTable.value.clearFilters();
    state.unmountPaginationData.page = 0;
    await updateDataFetch(true);
  },
  { deep: true }
);

const unmountPagination = async (data: IUnmountPagination): Promise<void> => {
  state.unmountPaginationData = data;
  await updateDataFetch();
};

const umountSetElements = (cb: ModelCbed): void => {
  entity.id = cb.id;
  emits('unmount-set', cb);
};

const unmountDbClick = (cb: ModelCbed): void => {
  emits('unmount-dbl-set', cb);
};

const updateDataFetch = async (deleteOlds = false): Promise<void> => {
  if (!props.refetchData) {
    cbedStore.clearAllCbed();
    return;
  }

  const parametrs = {
    ...state.unmountPaginationData,
    isSortedByAttention: props.filterParams?.isSortedByAttention,
    isSortedByDate: props.filterParams?.isSortedByDate,
    isSortedByOwn: props.filterParams?.isSortedByOwn,
    isDiscontinued: props.filterParams?.isDiscontinued,
    idsToIgnore: props.idsToIgnore || [],
    enableIsDiscontinuedView: props.enableDiscontinuedView
  };
  try {
    state.withOperationsCbedCount =
      await cbedStore.getCbEdOperations(parametrs);
  } catch (error) {
    if (isClientError(error)) {
      console.error('Ошибка при получении данных на клиенте', error);
      showMessage('', 'Ошибка при получении данных на клиенте', 'e');
    }
    throw error;
  }
  cbedStore.getAllCbedPagination(parametrs, deleteOlds);
};

onMounted(async () => {
  try {
    state.loader = true;
    state.withOperationsCbedCount = await cbedStore.getCbEdOperations({
      ...state.unmountPaginationData,
      isSortedByAttention: props.filterParams?.isSortedByAttention,
      isSortedByDate: props.filterParams?.isSortedByDate,
      isSortedByOwn: props.filterParams?.isSortedByOwn,
      isDiscontinued: props.filterParams?.isDiscontinued,
      idsToIgnore: props.idsToIgnore || [],
      enableIsDiscontinuedView: props.enableDiscontinuedView
    });
  } catch (error) {
    if (isClientError(error)) {
      console.error('Ошибка при получении данных на клиенте', error);
      showMessage('', 'Ошибка при получении данных на клиенте', 'e');
    }
    throw error;
  } finally {
    state.loader = false;
  }
});
</script>

<style scoped>
.table-cbed__designation {
  width: 181px;
}
.table-cbed__name {
  width: 340px;
}
</style>
