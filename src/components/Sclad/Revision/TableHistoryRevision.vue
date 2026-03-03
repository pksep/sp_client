<template>
  <div class="revision__history" :data-testid="props.dataTestid">
    <h4 :data-testid="`${props.dataTestid}-TableRevision-History-Title`">
      {{ $tt('revision.historyTable.title') }}
    </h4>
    <YTable
      class="revision__history__table-pagination"
      :data-testid="`${props.dataTestid}-TableRevision-TablePagination`"
      @unmount-scroll="callPagination"
    >
      <template #head>
        <YHeadTableRow
          :data-testid="`${props.dataTestid}-TableRevision-TableHead`"
        >
          <YTableTh
            class="revision-history-table__th-number"
            :data-testid="`${props.dataTestid}-TableRevision-TableHead-Number`"
            >№</YTableTh
          >
          <YTableTh
            v-if="
              state.revisionTableItems.header[1].include?.includes(
                props.typeObject
              ) || state.revisionTableItems.header[1].include?.length === 0
            "
            class="revision-history-table__th-designation"
            :data-testid="`${props.dataTestid}-TableRevision-TableHead-Designation`"
          >
            {{ $tt('revision.table.designation') }}
          </YTableTh>
          <template
            v-for="item of state.revisionHistoryTableItems.header"
            :key="item.label"
          >
            <YTableTh
              :class="`${transformToClasses(item.label, ['revision', 'history-table'])}`"
              :data-testid="`TableRevision-TableHeader-${toPascalCase(item.label)}`"
            >
              {{ $tt(item.label) }}
            </YTableTh>
          </template>
        </YHeadTableRow>
      </template>
      <template #search>
        <YSearch
          v-model="state.searchString"
          show-history
          :data-testid="`${props.dataTestid}-TableRevision-SearchInput`"
          :placeholder="$tt('revision.historyTable.search')"
          @enter="keySearch"
        />
      </template>

      <template #body>
        <YTableRow
          v-for="(item, key) of state.getRevisions"
          :key="key"
          :data-testid="`${props.dataTestid}-TableRevision-TableBody-Row${item.id}`"
        >
          <YTableTd
            class="center"
            :data-testid="`${props.dataTestid}-TableRevision-TableData-Number`"
          >
            {{ key + 1 }}
          </YTableTd>
          <YTableTd
            v-if="
              state.revisionTableItems.header[1].include?.includes(
                props.typeObject
              ) || state.revisionTableItems.header[1].include?.length === 0
            "
            :data-testid="`${props.dataTestid}-TableRevision-TableData-Designation`"
          >
            {{ item.entity?.designation || '-' }}
          </YTableTd>
          <YTableTd
            class="table__revision-table-td__name"
            :data-testid="`${props.dataTestid}-TableRevision-TableData-Name`"
            >{{ item.entity?.name
            }}<AlertTriangle
              v-if="item.entity?.attention"
              :text="item.entity?.description"
            /><DiscontinuedIcon v-if="item.discontinued" />
          </YTableTd>
          <YTableTd
            class="center"
            :data-testid="`${props.dataTestid}-TableRevision-TableData-Responsible`"
          >
            {{ getUserLogin(item.user_id) }}
          </YTableTd>
          <YTableTd
            class="center"
            :data-testid="`${props.dataTestid}-TableRevision-TableData-Was`"
          >
            {{ item.last_count }}
          </YTableTd>
          <YTableTd
            class="center"
            :data-testid="`${props.dataTestid}-TableRevision-TableData-Became`"
          >
            {{ item.new_count }}
          </YTableTd>
          <YTableTd
            :data-testid="`${props.dataTestid}-TableRevision-TableData-DateTime`"
          >
            {{ getLocalDateAndTime(item.createdAt, false, true) }}
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>
  </div>
</template>

<script setup lang="ts">
import { reactive, onMounted, computed, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import { handleScroll } from '@/utils/pagination';
import { ITableRevisionProps } from '@/components/Sclad/Revision/interfaces/interfaces';
import { RevisionEntityTypes } from '@pksep/zod-shared';
import { useScladStore } from '@/stores/sclad';
import { useRoute } from 'vue-router';
import { toPascalCase } from '@/utils';
import { transformToClasses } from '@/utils/translate';
import {
  revisionHistoryTableItems,
  revisionTableItems
} from './revision-items';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';

const scladStore = useScladStore();
const usersStore = useUsersStore();
const route = useRoute();
const props = withDefaults(defineProps<ITableRevisionProps>(), {});

const state = reactive({
  page: 0,
  isScrolling: false,
  searchString: '',
  isFirstLoad: true,
  loader: false,
  revisionHistoryTableItems,
  revisionTableItems,
  getRevisions: computed(() => scladStore.getRevisions),
  getRevisionCount: computed(() => scladStore.getRevisionCount),
  getUsers: computed(() => usersStore.getUsers),
  selectedObject: computed(() => currentObject())
});

watch(
  () => props.typeObject,
  async () => {
    if (route.params.entityType === 'null' || !state.isFirstLoad) {
      await clearAllData();
    }
    state.isFirstLoad = false;
  }
);

watch(
  () => props.selectedItemName,
  async newVal => {
    await keySearch(newVal);
  }
);

const currentObject = (): RevisionEntityTypes => {
  return RevisionEntityTypes[props.typeObject];
};

const clearPaginationData = (): void => {
  scladStore.clearRevision();
  state.page = 0;
  state.searchString = '';
};

const keySearch = async (key: string): Promise<void> => {
  clearPaginationData();
  state.searchString = key.trim();
  await updateData();
};

const updateData = async (): Promise<void> => {
  await scladStore.fetchHistoryRevision({
    page: state.page,
    searchString: state.searchString,
    entityType: props.typeObject
  });
};

const clearAllData = async (): Promise<void> => {
  clearPaginationData();
  await updateData();
};

const paginationFetch = async (): Promise<void> => {
  if (state.getRevisions.length) {
    state.page += 1;
    await updateData();
  }
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getRevisionCount,
    itemsLength: state.getRevisions.length,
    state: state,
    scrollElement: '.revision__history__table-pagination'
  });
};

const getUserLogin = (userId: number): string => {
  for (const user of state.getUsers) {
    if (userId == user.id) return user.login;
  }

  return '-';
};

onMounted(async () => {
  state.loader = true;
  await clearAllData();
  await usersStore.getAllUsers({ light: true, checkedCache: false });
  state.loader = false;
});

defineExpose({
  clearAllData
});
</script>

<style scoped>
.revision__history {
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

.revision__history__table-pagination {
  height: calc(100vh - 312px);
  --th-vertical-padding: 16px;
  --th-horizontal-padding: 8px;
  & th {
    line-height: inherit;
  }
}

th.revision-history-table__th-number {
  width: 40px;
}

th.revision-history-table__th-designation {
  width: 112px;
}

th.revision-history-table__th-name {
  width: 197px;
}

th.revision-history-table__th-responisble {
  width: 129px;
}

th.revision-history-table__th-was {
  width: 65px;
}

th.revision-history-table__th-became {
  width: 65px;
}

th.revision-history-table__th-dateTime {
  width: 90px;
}

th.revision-history-table__th-type {
  width: 80px;
}

.revision__history__table-pagination:has(.scroll-wrapper__track_vertical) {
  margin-right: -9px;
}

.table__revision-table-td__name {
  overflow: hidden;
  overflow-wrap: break-word;
}
</style>
