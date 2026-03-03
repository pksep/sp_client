<template>
  <BasePage class="profile-page" data-testid="ProfilePage">
    <template #title>{{ $t('views.profile') }}</template>

    <template #default>
      <UsersBlock
        class="profile-page__user-block"
        data-testid="ProfilePage-UserBlock"
        type="edit"
        :user="state.userData"
        @unmount-save="unmountsSaveUser"
      />

      <Loader v-if="state.loader" data-testid="ProfilePage-Component-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  IUserForm,
  IUsersBlockFiles
} from '@/components/Users/interfaces/interfaces';
import UsersBlock from '@/components/Users/UsersBlock.vue';
import { useAuthStore } from '@/stores/auth';
import { useFilesStore } from '@/stores/documents';
import { IUserData } from '@/stores/interfaces/users';
import { useUsersStore } from '@/stores/users';
import { showMessage } from '@/utils';
import getFormData from '@/utils/formData/get-form-data';
import { ModelDocuments } from '@pksep/zod-shared';
import { onMounted, reactive } from 'vue';
import { useRoute } from 'vue-router';
import { v4 } from 'uuid';

defineOptions({
  name: 'ProfilePage'
});

const route = useRoute();
const userStore = useUsersStore();
const authStore = useAuthStore();
const filesStore = useFilesStore();

const state = reactive<{
  userData: IUserData | null;
  id: number | undefined;
  loader: boolean;
}>({
  userData: null,
  id: Number(route.params.id),
  loader: false
});

const unmountsSaveUser = async (
  form: IUserForm,
  files?: IUsersBlockFiles
): Promise<void> => {
  if (state.userData) {
    state.loader = true;
    const updatePayload: any = {
      initial: form.initial,
      login: form.login,
      note: form.note,
      serviceNumber: form.serviceNumber,
      requisites: form.requisites,
      role: form.role,
      id: state.id
    };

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
        updatePayload.image = String(res.id);
      }
    }

    if (files.filebase) {
      updatePayload.documentIds = files.filebase;
    }

    if (form.newPassword) {
      updatePayload.newPassword = form.newPassword;
    }

    const res = await userStore.updateUser(updatePayload);

    if (res) {
      const newUser = await userStore.getUserById(res.id);

      state.userData = newUser;
      if (newUser.id === authStore.getAuth?.id) {
        authStore.updateAuth({ auth: newUser });
      }

      showMessage('', 'Пользователь успешно обновлен', 's');
    }

    state.loader = false;
  }
};
const saveAvatar = async (formData: FormData): Promise<{ id: string } | null> => {
  const res = await filesStore.pushAvatar(formData);
  return res;
};

const getUserData = async (id: number): Promise<IUserData> => {
  const res = await userStore.getUserById(id);
  return res;
};

onMounted(async () => {
  state.loader = true;

  const id = state.id;
  if (id) {
    state.userData = await getUserData(id);
  }

  state.loader = false;
});
</script>

<style scoped>
.profile-page__user-block {
  max-width: 64.4%;
}
</style>
