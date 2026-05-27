<template>
  <YTable
    class="table-yui-kit"
    data-testid="UserTableList-Table"
    @unmount-paginate="handlePaginate"
    @unmount-scroll="callPagination"
  >
    <template #colspan>
      <col style="width: 52px" />
      <col style="width: 120px" />
      <col style="width: 250px" />
      <col style="width: 285px" />
    </template>
    <template #head>
      <YHeadTableRow
        class="table-yui-kit__tr"
        data-testid="UserTableList-Thead-TableRow"
      >
        <YTableTh
          class="table-yui-kit__th colored user-table-list__th user-table-list__checkbox"
          data-testid="UserTableList-Thead-Checkbox"
        >
          <YCheckbox
            v-if="!props.getOne"
            data-testid="UserTableList-Thead-InputCheckbox"
            size="small"
            :model-value="state.checkUserList.size === state.getUsers.length"
            @change="checkAll"
          />
        </YTableTh>

        <YTableTh
          class="table-yui-kit__th colored user-table-list__table_number"
          data-testid="UserTableList-Thead-TabelNumber"
        >
          Табельный номер
        </YTableTh>

        <YTableTh
          class="table-yui-kit__th colored user-table-list__table_job-title"
          data-testid="UserTableList-Thead-JobTitle"
        >
          Должность
        </YTableTh>

        <YTableTh
          class="table-yui-kit__th colored user-table-list__table_job-full-name"
          data-testid="UserTableList-Thead-FullName"
        >
          ФИО
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchStr"
        data-testid="UserTableList-Thead-SearchInput"
        placeholder="Поиск по инициалам и табелю"
        show-history
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>
    <template #body>
      <YTableRow
        v-for="user in state.getUsers"
        :key="user.id"
        class="table-yui-kit__tr"
        :data-testid="`UserTableList-Tbody-TableRow${user.id}`"
        @click="getCheckUser(user)"
      >
        <YTableTd
          class="table-yui-kit__td user-table-list__td td-flex"
          data-testid="UserTableList-Tbody-Checkbox"
        >
          <YCheckbox
            data-testid="UserTableList-Tbody-CheckboxInput"
            size="small"
            :model-value="state.checkUserList.has(user.id)"
            @click.stop
            @update:model-value="() => getCheckUser(user)"
          />
        </YTableTd>

        <YTableTd
          class="table-yui-kit__td"
          data-testid="UserTableList-Tbody-TabelNumber"
        >
          {{ user.serviceNumber }}
        </YTableTd>

        <YTableTd
          class="table-yui-kit__td"
          data-testid="UserTableList-Tbody-JobTitle"
        >
          {{ getUserRoleLabel(user.role) }}
        </YTableTd>

        <YTableTd
          class="table-yui-kit__td"
          data-testid="UserTableList-Tbody-FullName"
        >
          {{ user.initial }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
  <Loader v-if="state.loader" data-testid="UserTableList-Loader" />
  <YButton
    v-if="!props.getOne"
    class="modal-list-user__section-button-add"
    data-testid="ModalListUser-Section-AddButton"
    size="small"
    :disabled="!state.checkUserList.size"
    @click="returnUsers"
  >
    <YIcon
      data-testid="ModalListUser-AddButton-Icon"
      height="16"
      name="plus16"
      width="16"
    />
    Добавить
  </YButton>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Выбрать сотрудника => Активные пользователи || Архив
 * [DiscoveryConditions]:
 * Кликнул на "Активные пользователи" => "список пользователей"
 */

import { handleScroll } from '@/utils/pagination';
import { computed, onMounted, reactive, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import { IUserTableListProps } from '@/components/Users/interfaces/interfaces';
import { ModelUser } from '@pksep/zod-shared';
import { getUserRoleLabel } from '@/components/Users/constants/roles';

const usersStore = useUsersStore();
const props = withDefaults(defineProps<IUserTableListProps>(), {
  isLight: true,
  ids: () => [],
  dataTestid: 'UserTableList'
});
const emits = defineEmits(['unmountSwitchArchive', 'unmountUserToShow']);

const state = reactive({
  isArchiveUsers: false,
  loader: false,
  ids: [],
  //для пагинации
  isChecked: false,
  isCanFetch: true,
  isScrolling: false,
  currentPage: 1,
  searchStr: '',
  getUsers: [],
  getUsersPaginate: computed(() => usersStore.getUsersPaginate),
  getUserBan: computed(() => usersStore.getUserBan),
  getUsersCount: computed(() => usersStore.getUsersCount),
  checkUserList: new Set(),
  selectUsers: []
});

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  if (val) state.getUsers.forEach(user => state.checkUserList.add(user.id));
  else state.checkUserList.clear();
};

const handleSearch = async (newSearchString: string): Promise<void> => {
  state.searchStr = newSearchString;
  state.currentPage = 1;
  usersStore.clearUsersFromPagination();
  await fetchUsersWithPagination();
};

watch(
  () => props.ids,
  (newValue, oldValue) => {
    if (newValue.length < oldValue.length) {
      state.ids = newValue;

      const filterUsers = state.getUsersPaginate.filter(item =>
        state.ids.includes(item.id)
      );

      state.selectUsers = filterUsers.filter(item =>
        state.ids.includes(item.id)
      );

      state.getUsers = state.getUsersPaginate.filter(
        userRef => !state.ids.includes(userRef.id)
      );

      checkAll(false);
    }
  }
);

const getCheckUser = (user: ModelUser): void => {
  if (props.getOne) {
    state.checkUserList.clear();
    state.checkUserList.add(user.id);
    emits('unmountUserToShow', [user]);
  }

  if (state.checkUserList.has(user.id)) {
    state.checkUserList.delete(user.id);
  }
  state.checkUserList.add(user.id);
};

const fetchUsersWithPagination = async (): Promise<any> => {
  const res = await usersStore.getAllUsersPagination({
    light: props.isLight,
    searchSring: state.searchStr,
    ban: state.isArchiveUsers,
    page: state.currentPage,
    ids: []
  });

  state.getUsers = [...state.getUsersPaginate];

  state.isCanFetch = true;

  return res;
};

const paginationFetch = async (): Promise<any> => {
  if (state.isCanFetch === false) return;

  state.isCanFetch = false;
  state.currentPage++;
  const res = await fetchUsersWithPagination();

  return res;
};

const handlePaginate = (isCanPaginate: boolean): void => {
  if (isCanPaginate) {
    paginationFetch();
  }
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getUsersCount,
    itemsLength: state.getUsersPaginate.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const filterUsers = (): void => {
  if (props.getOne) {
    state.selectUsers = state.getUsers
      .slice(0)
      .filter(user => state.checkUserList.has(user.id));
  } else {
    state.selectUsers = state.selectUsers.concat(
      state.getUsers
        .slice(0)
        .filter(
          user =>
            state.checkUserList.has(user.id) &&
            state.selectUsers.findIndex(
              addedUser => addedUser.id === user.id
            ) === -1
        )
    );
    const selectUserIds = state.selectUsers.map(user => user.id);

    state.getUsers = state.getUsers.filter(
      user =>
        !(state.checkUserList.has(user.id) || selectUserIds.includes(user.id))
    );
  }

  state.checkUserList.clear();
};

const returnUsers = (): void => {
  filterUsers();
  emits('unmountUserToShow', state.selectUsers);
};

onMounted(async () => {
  state.loader = true;
  usersStore.clearUsersFromPagination();
  state.currentPage = 1;

  await fetchUsersWithPagination();
  if (props.ids?.length) {
    props.ids.forEach(state.checkUserList.add, state.checkUserList);
    filterUsers();
  }

  state.loader = false;
});
</script>
<style scoped>
.user-table-list {
  background: var(--background-light-color);
  padding: 15px;
  display: grid;
  gap: 10px;
  border-radius: 5px;
}

table.table-yui-kit {
  width: 100%;
  border: none;
  margin-top: 0;
  table-layout: fixed;
  & th.table-yui-kit__th,
  td.table-yui-kit__td {
    font-size: 14px;
  }
  & td.table-yui-kit__td {
    &:first-child {
      user-select: none;
    }
    &:not(:first-child) {
      text-align: left;
    }
  }
}

input.checkbox-yui-kit {
  margin-top: 4px;
}

table.table-yui-kit td.table-yui-kit__td.user-table-list__td {
  padding: 0;
}

table.table-yui-kit th.table-yui-kit__th {
  padding-block: 15.5px;
}

.modal-list-user__section-button-add {
  justify-self: end;
  margin-top: -5px;
}

.table-yui-kit {
  max-height: calc(100vh - 380px);

  & th {
    height: 66px;
    font-size: 14px;
    line-height: 100%;
  }

  & .td-flex {
    display: flex;
    justify-content: center;
  }
}
</style>
