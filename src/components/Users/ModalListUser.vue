<template>
  <ModalRight
    class="modal-list-user"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @close="closeModal"
  >
    <template #default>
      <div class="modal-list-user__section-content">
        <section
          class="modal-list-user__section"
          data-testid="ModalListUser-Section"
        >
          <h3
            class="modal-list-user__section-title"
            data-testid="ModalListUser-Section-Title"
          >
            Сотрудники
          </h3>
          <UserTableList
            :get-one="props.getOne"
            :ids="state.userListArr.map(user => user.id) || []"
            @unmount-user-to-show="setUser"
          />
          <div
            v-if="state.userListArr.length && !props.getOne"
            class="table-yui-kit__border"
            data-testid="ModalListUser-Table-Wrapper"
          >
            <table class="table-yui-kit" data-testid="ModalListUser-Table">
              <thead
                class="table-yui-kit__thead"
                data-testid="ModalListUser-Table-Thead"
              >
                <tr
                  class="table-yui-kit__tr"
                  data-testid="ModalListUser-Thead-TableRow"
                >
                  <th
                    class="table-yui-kit__th colored"
                    data-testid="ModalListUser-Thead-Number"
                    width="10%"
                  >
                    №
                  </th>
                  <th
                    class="table-yui-kit__th colored"
                    data-testid="ModalListUser-Thead-Login"
                    width="25%"
                  >
                    Табельный номер
                  </th>
                  <th
                    class="table-yui-kit__th colored"
                    data-testid="ModalListUser-Thead-Login"
                    width="60%"
                  >
                    ФИО
                  </th>
                  <th
                    class="table-yui-kit__th colored"
                    data-testid="ModalListUser-Thead-Remove"
                    width="10%"
                  ></th>
                </tr>
              </thead>
              <tbody
                class="table-yui-kit__tbody"
                data-testid="ModalListUser-TBody"
              >
                <tr
                  v-for="(user, inx) in state.userListArr"
                  :key="user.id"
                  class="table-yui-kit__tr"
                  :data-testid="`ModalListUser-TBody-TableRow${user.id}`"
                >
                  <td
                    class="table-yui-kit__td"
                    data-testid="ModalListUser-TBody-Number"
                  >
                    {{ inx + 1 }}
                  </td>
                  <td
                    class="table-yui-kit__td"
                    data-testid="ModalListUser-TBody-Login"
                  >
                    {{ user.serviceNumber }}
                  </td>

                  <td
                    class="table-yui-kit__td"
                    data-testid="ModalListUser-TBody-Login"
                  >
                    {{ user.login }}
                  </td>
                  <td
                    class="table-yui-kit__td modal-list-user__table__td"
                    data-testid="ModalListUser-TBody-Remove"
                  >
                    <YButton
                      data-testid="ModalListUser-TBody-Remove"
                      size="small"
                      type="ghost"
                      @click="removeUser(user.id)"
                    >
                      <YIcon
                        data-testid="ModalListUser-TBody-RemoveIcon"
                        name="delete-small"
                      />
                    </YButton>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
      <Loader v-if="state.loader" data-testid="ModalListUser-Loader" />
    </template>

    <template #bottom>
      <div
        class="modal-list-user__action-btns"
        data-testid="ModalListUser-ActionButtons"
      >
        <YButton
          data-testid="ModalListUser-ActionButtons-Cancel"
          size="medium"
          type="outline"
          @click="closeModal"
          >Отменить</YButton
        >
        <YButton
          data-testid="ModalListUser-ActionButtons-Add"
          size="medium"
          :disabled="!state.userListArr.length"
          @click="response"
        >
          Добавить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Действия пользователей => Выбрать сотрудника
 * [DiscoveryConditions]:
 * Кликнул на "иконку плюсик рядом с Сотрудник" => "Выбрать сотрудника"
 */

import UserTableList from '@/components/Users/UserTableList.vue';
import { computed, onMounted, reactive, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import type { IModalListUserProps } from '@/components/Users/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';

const usersStore = useUsersStore();

const emits = defineEmits(['unmount', 'close', 'remove']);
const props = withDefaults(defineProps<IModalListUserProps>(), {
  dataTestid: 'ModalListUser',
  openModal: false
});

const state = reactive({
  loader: false,
  userListArr: [],
  openModal: false,
  getUsers: computed(() => usersStore.getUsers)
});

const getUsersFromProps = (): void => {
  if (props.usersList) {
    state.userListArr = state.getUsers.filter(item =>
      props.usersList.includes(item.id)
    );
  } else {
    state.userListArr = [];
  }
};

const response = (enableClose: boolean = true): void => {
  if (props.getOne) {
    emits('unmount', state.userListArr[0]);
  } else {
    emits('unmount', state.userListArr);
  }
  if (enableClose) {
    closeModal();
  }
};

const removeUser = (userId: number): void => {
  state.userListArr = state.userListArr.filter(
    userObj => userObj?.id != userId
  );
};

const setUser = (userList): void => {
  state.userListArr = userList;
};

const closeModal = (): void => {
  state.openModal = false;
  emits('close');
  document.body.setAttribute('tabindex', '-1');
  document.body.focus();
};

watch([() => props.usersList, () => props.openModal], () => {
  state.openModal = props.openModal;
  getUsersFromProps();
});

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checkedCache: false });
  state.loader = false;

  state.openModal = props.openModal;

  getUsersFromProps();
});
</script>

<style scoped>
.modal-yui-kit {
  width: 820px;
  overflow-x: hidden;
}

.modal-list-user__section-content {
  display: grid;
  align-content: space-between;
  height: 100%;
  gap: 30px;
}

.modal-list-user__section {
  display: grid;
  gap: 15px;
}

.modal-list-user__section-title {
  color: var(--text-color);
  margin: 0;
  font-size: 20px;
  font-weight: bold;
}

.modal-list-user__action-btns {
  display: grid;
  bottom: 30px;
  place-content: center;
  grid-auto-flow: column;
  gap: 20px;
}
:deep(.table-yui-kit__th) {
  color: #181818;
}

table.table-yui-kit {
  width: 100%;
  border: none;
  margin-top: 0;
  & th.table-yui-kit__th,
  td.table-yui-kit__td {
    font-size: 14px;
  }
  & td.table-yui-kit__td:not(:first-child):not(:last-child) {
    text-align: left;
  }
  & th.table-yui-kit__th {
    padding-block: 11px;
  }
}

table.table-yui-kit td.modal-list-user__table__td {
  & button.button-yui-kit {
    padding: 2px;
    min-height: 22px;
    & .icon-yui-kit {
      color: var(--color, var(--error-color));
    }
  }
  & .disabled-yui-kit {
    background-color: transparent;
    & .icon-yui-kit {
      --color: var(--text-light-color);
    }
  }
}

table.table-yui-kit td.table-yui-kit__td {
  padding-block: 5.5px;
}

table.table-yui-kit
  tbody.table-yui-kit__tbody
  tr.table-yui-kit__tr:last-child
  > td.table-yui-kit__td {
  border-bottom: 0;
}

.modal-list-user__section-content .table-yui-kit {
  color: #181818;
}
</style>
