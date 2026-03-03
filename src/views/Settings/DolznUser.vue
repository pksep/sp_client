<template>
  <BasePage class="dolzn-user">
    <template #title> Должности сотрудников </template>

    <template #default>
      <div class="dolzn-user__column">
        <TableDolzn
          ref="tableRef"
          class="dolzn-user__table"
          :choosed-role
          :roles="allRoles"
          @unmount-choose="handleChoose"
        />

        <div class="dolzn-user__buttons">
          <YButton
            class="dolzn-user__button"
            size="small"
            :disabled="!state.hasAcess"
            @click="handleCreate"
          >
            <template #left-icon>
              <YIcon name="plus16" :height="16" :width="16" />
            </template>

            <template #default>Добавить</template>
          </YButton>

          {{ state.paramters }}

          <YButton
            class="dolzn-user__button"
            size="small"
            :disabled="!state.isCanChange"
            @click="handleEdit"
          >
            <template #left-icon>
              <YIcon name="editing" :height="16" :width="16" />
            </template>

            <template #default>Редактировать</template>
          </YButton>

          <YButton
            class="dolzn-user__button"
            size="small"
            :disabled="!state.isCanChange"
            @click="handleDelete"
          >
            <template #left-icon>
              <YIcon name="archive" :height="16" :width="16" />
            </template>

            <template #default>Архив</template>
          </YButton>
        </div>
      </div>

      <ModalRoles
        :open="state.isShowModal"
        :parametrs="parametrs"
        @unmount-action="handleAction"
        @unmount-cancel="hideModal"
      />

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="hideModal"
        @unmount-confirm="deleteRole"
      >
        <template #title>Архив</template>

        Вы уверены, что хотите перенести в архив “{{ choosedRole?.name }}”?
      </ModalConfirm>

      <Loader v-if="state.loader" data-testid="DolznUser-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import {
  computed,
  ComputedRef,
  onMounted,
  onUnmounted,
  reactive,
  useTemplateRef
} from 'vue';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableDolzn from '@/components/DolznUser/TableDolzn.vue';
import useDolznUser from '@/components/DolznUser/extensions/use-dolzn-user';
import ModalRoles from '@/components/DolznUser/ModalRoles.vue';
import { IRole } from '@/stores/interfaces/roles/interface';
import { IModalRoleActionDto } from '@/components/DolznUser/interfaces/interfaces';
import changeStyleProperties from '@/utils/changeStyleProperties';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { ActionsEnum } from '@/layouts/enums/enums';

const authStore = useAuthStore();
const {
  allRoles,
  choosedRole,
  createRole,
  updateRole,
  fetchRoles,
  deleteRole,
  handleChoose: composableHandleChoose
} = useDolznUser();

const state = reactive<{
  isShowModal: boolean;
  isShowConfirm: boolean;
  loader: boolean;
  type: ActionsEnum.create | ActionsEnum.update;

  hasAcess: ComputedRef<boolean>;
  isCanChange: ComputedRef<boolean>;
}>({
  isShowConfirm: false,
  isShowModal: false,
  loader: false,
  type: ActionsEnum.create,

  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'positionEmployees',
      true
    )
  ),
  isCanChange: computed(() => state.hasAcess && Boolean(choosedRole.value))
});

const parametrs = computed<{
  type: ActionsEnum.create | ActionsEnum.update;
  role: IRole | null;
  id: number;
  name: string;
  description: string;
}>(() => ({
  type: state.type,
  role: choosedRole.value,
  id: choosedRole.value?.id,
  description: choosedRole.value?.description,
  name: choosedRole.value?.name
}));

const tableRef = useTemplateRef<InstanceType<typeof TableDolzn>>('tableRef');

const hideModal = (): void => {
  state.isShowModal = false;
  state.isShowConfirm = false;
};

const showModalRoles = (): void => {
  state.isShowModal = true;
};

const showConfirm = (): void => {
  state.isShowConfirm = true;
};

const handleChoose = (role: IRole | null): void => {
  composableHandleChoose(role);
};

const handleCreate = (): void => {
  (state.type = ActionsEnum.create), showModalRoles();
};

const handleDelete = (): void => {
  showConfirm();
};

const handleEdit = (): void => {
  state.type = ActionsEnum.update;
  showModalRoles();
};

const handleAction = async (data: IModalRoleActionDto): Promise<void> => {
  state.loader = true;

  if (state.type === ActionsEnum.create) {
    await createRole({
      description: data.description,
      name: data.name
    });
  } else if (state.type === ActionsEnum.update) {
    await updateRole(data.name, data.description);
  }

  state.loader = false;
};

const setHeight = (): void => {
  if (tableRef.value) {
    const height = document.documentElement.clientHeight;

    const tableHeight = height - 209 - 66;

    changeStyleProperties(
      {
        '--table-body-max-height': tableHeight + 'px'
      },
      tableRef.value.$el
    );
  }
};

onMounted(async () => {
  setHeight();
  window.addEventListener('resize', setHeight);
  state.loader = true;
  await fetchRoles();
  state.loader = false;
});

onUnmounted(() => {
  window.removeEventListener('resize', setHeight);
});
</script>

<style scoped>
.dolzn-user {
  --base-page-font-size: 16px;
}
.dolzn-user__column {
  display: flex;
  flex-direction: column;
  max-width: 770px;
  gap: 10px;
}
.dolzn-user__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.dolzn-user__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.dolzn-user__button:first-child :deep(svg) {
  display: flex;
}

.dolzn-user__table {
  max-height: calc(100vh - 207px);
}
</style>
