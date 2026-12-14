<template>
  <BasePage class="users-page">
    <template #title>{{ $t('settings.staff') }}</template>

    <template #default>
      <div class="users-page__content">
        <div class="users-page__column">
          <div class="users-page__list-wrapper">
            <div class="users-page__list-title">{{ $t('settings.staff') }}</div>
            <UserTableListNew
              ref="table"
              class="users-page__table"
              :searchStr
              :select-id="state.selectUser?.id"
              :users
              @unmount-choose="unmountsChoose"
              @unmount-scroll="unmontsScrollTable"
              @unmount-search="unmountsSearchTable"
            />
          </div>

          <div class="users-page__buttons">
            <YButton
              class="users-page__button"
              data-testid="UsersPage-Content-Buttons-Button-1"
              size="small"
              @click="unmountsChooseCreate"
            >
              <template #left-icon>
                <YIcon
                  class="users-page__button-icon"
                  data-testid="UsersPage-Content-Buttons-Button-1-Icon"
                  name="plus16"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default> Добавить </template>
            </YButton>

            <YButton
              class="users-page__button"
              data-testid="UsersPage-Content-Buttons-Button-3"
              size="small"
              :disabled="!isUserChoosen"
              @click="unmountsChooseEdit"
            >
              <template #left-icon>
                <YIcon
                  data-testid="UsersPage-Content-Buttons-Button-2-Icon"
                  name="editing"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default> Редактировать</template>
            </YButton>

            <YButton
              class="users-page__button"
              data-testid="UsersPage-Content-Buttons-Button-4"
              size="small"
              :disabled="!isUserChoosen"
              @click="showConfirm"
            >
              <template #left-icon>
                <YIcon
                  data-testid="UsersPage-Content-Buttons-Button-2-Icon"
                  name="archive"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default> Архив</template>
            </YButton>
          </div>
        </div>

        <div class="users-page__column">
          <Transition name="profile">
            <UsersBlock
              v-if="state.selectUser || state.selectStatus === 'create'"
              :type="state.selectStatus"
              :user="state.userData"
              @unmount-cancel="unmountsCancelUser"
              @unmount-save="unmountsSaveUser"
            />
          </Transition>
        </div>
      </div>

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="hideConfirm"
        @unmount-confirm="banUser"
      >
        Вы уверены, что хотите перенести сотрудника “{{
          state.selectUser.initial
        }}”в архив?
      </ModalConfirm>

      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  useTemplateRef
} from 'vue';
import { useUsersStore } from '@/stores/users';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage.vue';
import UserTableListNew from '@/components/Users/UserTableListNew.vue';
import useUsersTable from '@/components/Users/extensions/use-users-table';
import { normalizeUserRequisites } from '@/components/Users/extensions/use-users-form';
import { isEqual } from 'lodash';
import { IUser, IUserData } from '@/stores/interfaces/users';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { showMessage } from '@/utils';
import UsersBlock from '@/components/Users/UsersBlock.vue';
import {
  IUserForm,
  IUsersBlockFiles,
  TUsersBlockType
} from '@/components/Users/interfaces/interfaces';
import { useFilesStore } from '@/stores/documents';
import changeStyleProperties from '@/utils/changeStyleProperties';
import { v4 } from 'uuid';

const usersStore = useUsersStore();
const authStore = useAuthStore();
const filesStore = useFilesStore();

const isUserChoosen = computed(() => Boolean(state.selectUser));

const state = reactive<{
  loader: boolean;
  selectUser: IUser | null;
  userData: IUserData | null;
  isShowConfirm: boolean;
  selectStatus: TUsersBlockType;
}>({
  loader: false,
  selectUser: null,
  selectStatus: 'show',

  isShowConfirm: false,
  userData: null
});

const checkFirstOpenTable = async (): Promise<void> => {
  if (tableRef.value) {
    const clientHeight = tableRef.value.$el.clientHeight;

    const children = tableRef.value.$el.querySelectorAll(
      '.user-table-list-new__row'
    );
    const tr = children[0];

    if (tr) {
      const rect = tr.getBoundingClientRect();

      const totalHeight = rect.height * children.length;
      if (totalHeight < clientHeight) {
        await paginationFetch();
      }
    }
  }
};

const {
  callPagination,
  users,
  searchStr,
  paginationFetch,
  fetchUsersWithPagination
} = useUsersTable({
  search: checkFirstOpenTable
});

const tableRef = useTemplateRef<InstanceType<typeof UserTableListNew>>('table');

const unmontsScrollTable = (e: Event): void => callPagination(e);

const unmountsSearchTable = (value: string): void => {
  searchStr.value = value;
};

const unmountsChoose = async (id: number | null): Promise<void> => {
  state.loader = true;
  state.selectStatus = 'show';
  state.selectUser = users.value.find(user => user.id === id) || null;

  if (id) {
    state.userData = await getUserData(id);
  }
  state.loader = false;
};

const unmountsChooseEdit = (): void => {
  state.selectStatus = 'edit';
};

const unmountsChooseCreate = (): void => {
  state.selectStatus = 'create';

  state.selectUser = null;
  state.userData = null;
};

const unmountsCancelUser = (): void => {
  state.selectStatus = 'show';
};

const unmountsSaveUser = async (
  form: IUserForm,
  files?: IUsersBlockFiles
): Promise<void> => {
  state.loader = true;
  const payload: Record<string, any> = {
    note: form.note,
    initial: form.initial,
    login: form.login,
    serviceNumber: form.serviceNumber,
    role: form.role
  };

  if (
    state.selectStatus === 'create' ||
    !isEqual(
      form.requisites,
      normalizeUserRequisites(state.userData?.requisites)
    )
  ) {
    payload.requisites = form.requisites;
  }

  if (files.avatar) {
    const imageData = new FormData();
    imageData.append('document', files.avatar);
    imageData.append(
      'docs',
      JSON.stringify([
        {
          type: '',
          version: 1,
          description: '',
          name: v4() + '_' + files.avatar.name,
          newVersion: false,
          ava: true
        }
      ])
    );

    const res = await saveAvatar(imageData);

    if (res && res.id) {
      payload.image = String(res.id);
    }
  } else {
    if (state.selectStatus === 'create') {
      payload.image = null;
    }
  }

  if (files.filebase) {
    payload.documentIds = files.filebase;
  }

  if (state.selectStatus === 'edit') {
    if (form.newPassword) {
      payload.newPassword = form.newPassword;
    }

    payload.id = state.selectUser.id;

    const res = await usersStore.updateUser(payload);

    if (!res) {
      state.loader = false;
      return;
    }

    const newUser = await usersStore.getUserById(res.id);
    const user = users.value.find(user => user.id === state.selectUser.id);
    if (user) Object.assign(user, newUser);

    state.userData = newUser;
    showMessage('', 'Пользователь успешно обновлен', 's');
  } else if (state.selectStatus === 'create') {
    if (form.newPassword) {
      payload.password = form.newPassword;
    }
    const res = await usersStore.saveUser(payload);
    if (res.result) {
      const newUser = await usersStore.getUserById(res.result.id);
      users.value.push(newUser);
      state.userData = newUser;
      nextTick(() => {
        state.selectUser =
          users.value.find(user => user.id === newUser.id) || null;
      });
      showMessage('', 'Пользователь успешно создан', 's');
    } else {
      showMessage('', 'Ошибка создания пользователя', 'e');
    }
  }

  state.selectStatus = 'show';
  state.loader = false;
};

const hideConfirm = (): void => {
  state.isShowConfirm = false;
};

const showConfirm = (): void => {
  state.isShowConfirm = true;
};

const saveAvatar = async (
  formData: FormData
): Promise<{ id: string } | null> => {
  const res = await filesStore.pushAvatar(formData);
  return res;
};

const getUserData = async (id: number): Promise<IUserData> => {
  const res = await usersStore.getUserById(id);
  return res;
};

const banUser = async (): Promise<void> => {
  if (!state.selectUser) showMessage('', 'Пользователь не выбран', 'w');
  state.loader = true;

  const mes = await usersStore.banUserById(state.selectUser.id);
  showMessage('', mes.message, mes.type);
  authStore.removeSession(state.selectUser.id);

  if (mes.type == 's') {
    users.value = users.value.filter(user => user.id !== state.selectUser.id);
  }

  state.selectUser = null;
  state.loader = false;

  hideConfirm();
};

onMounted(async () => {
  state.loader = true;
  await fetchUsersWithPagination();
  await checkFirstOpenTable();
  state.loader = false;
});

onUnmounted(() => {
  changeStyleProperties({
    overflow: 'initial'
  });
});
</script>

<style scoped>
:global(body) {
  overflow-y: scroll;
}
.users-page__table {
  height: calc(100vh - 331px);
}

.users-page__content {
  position: relative;
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 20px;
}

.users-page__column {
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
}

.users-page__column:first-child {
  position: sticky;
  top: 83px;
  max-width: 600px;
  height: auto;
  flex: 0 1 600px;
}

.users-page__column:last-child :deep(fieldset.input-yui-kit:not(.readonly)),
.users-page__column:last-child
  :deep(.select-list-yui-kit__current:not(.disabled-yui-kit)),
.users-page__column:last-child :deep(textarea:not(:disabled):not([readonly])) {
  background-color: var(--surface-input-secondary, #eef4ff);
}

.users-page__column:last-child :deep(.user-row-info__main) {
  min-width: 0;
}

.users-page__column:last-child {
  flex: 1 1 640px;
  max-width: 987px;
}

.users-page__list-wrapper {
  padding: 15px 3px 12px 12px;

  display: flex;
  flex-direction: column;
  gap: 15px;

  border-radius: 5px;
  background-color: var(--white);
}

.users-page__list-title {
  align-self: center;
  color: var(--primary-color);
  font-weight: 700;
}

.users-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.users-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.users-page__button-icon {
  display: flex;
}

@media (max-width: 1280px) {
  .users-page__column:first-child {
    position: static;
  }
}

@media (max-width: 720px) {
  .users-page__buttons {
    flex-wrap: wrap;
    justify-content: flex-start;
    height: auto;
  }
}

.profile-enter-active,
.profile-leave-active {
  transition: all 0.2s ease;
}
.profile-enter-from,
.profile-leave-to {
  opacity: 0;
}
.profile-enter-to,
.profile-leave-from {
  opacity: 1;
}
</style>
