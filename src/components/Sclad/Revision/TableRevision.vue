<template>
  <div
    class="main_container__table-content-history"
    :data-testid="props.dataTestid"
    @scroll="callPagination"
  >
    <h3 data-testid="TableRevision-History-Title">История изменений</h3>
    <table data-testid="TableRevision-Table">
      <thead>
        <tr>
          <th data-testid="TableRevision-TableHead-Number">№</th>
          <th
            v-if="props.typeObject !== EntityTypes.material"
            data-testid="TableRevision-TableHead-Designation"
          >
            Обозначение
          </th>
          <th data-testid="TableRevision-TableHead-Name">Название</th>
          <th data-testid="TableRevision-TableHead-Responsible">
            Ответственный
          </th>
          <th data-testid="TableRevision-TableHead-Was">Было</th>
          <th data-testid="TableRevision-TableHead-Became">Стало</th>
          <th data-testid="TableRevision-TableHead-DateTime">
            Дата и Время изменения
          </th>
          <th data-testid="TableRevision-TableHead-entity-type">
            Тип сущности
          </th>
        </tr>

        <tr>
          <td colspan="7" data-testid="TableRevision-SearchRow">
            <Search
              data-testid="TableRevision-SearchInput"
              :placeholder="'Поиск по наименованию'"
              @unmount="keySearch"
            />
          </td>
        </tr>
      </thead>

      <tbody data-testid="TableRevision-TBody">
        <tr
          v-for="(item, key) of state.getRevisions"
          :key="key"
          :data-testid="`TableRevision-TableBody-Row${item.id}`"
        >
          <td class="center" data-testid="TableRevision-TableData-Number">
            {{ key + 1 }}
          </td>
          <td
            v-if="props.typeObject !== EntityTypes.material"
            data-testid="TableRevision-TableData-Designation"
          >
            {{ item.articl || item.designation || '-' }}
          </td>
          <td data-testid="TableRevision-TableData-Name">
            {{ item.name
            }}<AlertTriangle v-if="item?.attention" :text="item?.description" />
            <DiscontinuedIcon v-if="item.discontinued" />
          </td>
          <td class="center" data-testid="TableRevision-TableData-Responsible">
            {{ getUserLogin(item.user_id) }}
          </td>
          <td class="center" data-testid="TableRevision-TableData-Was">
            {{ item.last_count }}
          </td>
          <td class="center" data-testid="TableRevision-TableData-Became">
            {{ item.new_count }}
          </td>
          <td
            v-html="getTimer(item.createdAt)"
            class="center"
            data-testid="TableRevision-TableData-DateTime"
          ></td>
          <td class="center" data-testid="TableRevision-TableData-EntityType">
            {{
              $tt(`entityNames.${state?.selectedObject || EntityTypes.product}`)
            }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { reactive, onMounted, computed, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import { handleScroll } from '@/utils/pagination';
import { ITableRevisionProps } from '@/components/Sclad/Revision/interfaces/interfaces';
import { EntityTypes, getReversDate } from '@pksep/zod-shared';
import { useScladStore } from '@/stores/sclad';
import { useRoute } from 'vue-router';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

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

const getTimer = dateCreate => {
  const { date, time } = getReversDate(dateCreate);
  return `<strong>${date}</strong> <br> <small>${time}</small>`;
};

const currentObject = () => {
  return EntityTypes[props.typeObject];
};

const clearPaginationData = () => {
  scladStore.clearRevision();
  state.page = 0;
  state.searchString = '';
};

const keySearch = async key => {
  clearPaginationData();
  state.searchString = key;
  await updateData();
};

const updateData = async () => {
  await scladStore.fetchHistoryRevision({
    page: state.page,
    searchString: state.searchString,
    typeObject: props.typeObject
  });
};

const clearAllData = async () => {
  clearPaginationData();
  await updateData();
};

const paginationFetch = async () => {
  if (state.getRevisions.length) {
    state.page += 1;
    await updateData();
  }
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getRevisionCount,
    itemsLength: state.getRevisions.length,
    state: state,
    scrollElement: '.main_container__table-content-history'
  });
};

const getUserLogin = user_id => {
  for (const user of state.getUsers) {
    if (user_id == user.id) return user.login;
  }

  return '-';
};

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checkedCache: false });
  state.loader = false;
});

defineExpose({
  clearAllData
});
</script>

<style scoped>
.main_container__table-content-history {
  min-width: 800px !important;
  height: 700px;
  overflow: auto;
  display: block;
}
</style>
