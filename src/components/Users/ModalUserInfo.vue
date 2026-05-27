<template>
  <ModalRight
    v-bind="props"
    width="587px"
    :data-testid="props.dataTestid"
    :loader="state.loader"
    @unmount-close="closeModal"
  >
    <template #title> Информация о пользователе </template>
    <template #default v-if="state.user">
      <div class="modal-user-info-block">
        <AvatarBlock
          :alt="state.user.initial"
          :is-edit="false"
          :url="state.user.image"
          :width="125"
        />

        <div>
          <div class="modal-user-info-block__inital">
            {{ state.user.initial }}
          </div>

          <div class="modal-user-info-block__online">
            Был в сети:
            {{
              getLocalDateAndTime(
                new Date(Number(state.user.last_online)),
                true
              )
            }}
          </div>
          <div class="modal-user-info-block__role">
            <span>Должность: </span>{{ getUserRoleLabel(state.user.role) }}
          </div>
        </div>
      </div>

      <h3 class="modal-user-info__contact-label">Контактные данные</h3>

      <UserContactInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Табельный номер</template>

          <template #default>{{ state.user.serviceNumber }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Логин</template>

          <template #default>{{ state.user.login }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Телефон</template>

          <template #default>{{ state.user.requisites[0].value }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Эл. почта</template>

          <template #default>{{ state.user.requisites[1].value }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Телеграм</template>

          <template #default>{{ state.user.requisites[2].value }}</template>
        </UserRowInfo>
      </UserContactInfo>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { onUnmounted, reactive, watch } from 'vue';
import ModalRight from '@/UI/ModalRight.vue';
import { IModalUserInfo } from './interfaces/interfaces';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import { useUsersStore } from '@/stores/users';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import AvatarBlock from './AvatarBlock.vue';
import UserContactInfo from './UserContactInfo.vue';
import UserRowInfo from './UserRowInfo.vue';
import { getUserRoleLabel } from '@/components/Users/constants/roles';

const props = withDefaults(defineProps<IModalUserInfo>(), {
  dataTestid: 'ModalUser'
});

const state = reactive({
  loader: false,
  user: null
});

const userStore = useUsersStore();

watch(
  () => props.open,
  async () => {
    if (!props.open || !props.id) return;

    state.loader = true;

    state.user = await userStore.getUserById(props.id);

    state.loader = false;
  }
);

const emits = defineEmits<IYModalEmit>();

const closeModal = () => {
  state.user = null;
  emits('unmount-close');
};

onUnmounted(() => {
  closeModal();
});
</script>

<style scoped>
.modal-user-info-block {
  display: flex;
  gap: 20px;

  & .modal-user-info-block__inital {
    color: var(--primary-color);
    font-size: 20px;
    font-weight: 700;
    height: 20px;
  }

  & .modal-user-info-block__online {
    margin-top: 10px;
    color: var(--text-neutral-color);
    font-size: 16px;
    height: 19px;
  }

  & .modal-user-info-block__role {
    margin-top: 10px;
    font-size: 20px;
    height: 22px;
    font-size: 18px;
    color: var(--text-color);

    & > span {
      color: var(--primary-color);
    }
  }
}

.modal-user-info__contact-label {
  margin: 5px 0 0;
  font-size: 18px;
  height: 22px;
}
</style>
