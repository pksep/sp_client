<template>
  <YModal
    class="old-modals"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @close="destroyModalF"
  >
    <h3 data-testid="ModalAddRoles-RightMenuModal-Headings">
      {{ state.titleapp }} должности
    </h3>
    <p class="right-menu-p" data-testid="ModalAddRoles-RightMenuModal-Name">
      <span data-testid="ModalAddRoles-RightMenuModal-NameSpan"
        >Наименование: </span
      ><input
        v-model.trim="state.inputs"
        data-testid="ModalAddRoles-RoleNameInput"
        placeholder="Пример: Слесарь"
        type="text"
      />
    </p>
    <p
      class="right-menu-p right-menu-p__description"
      data-testid="ModalAddRoles-RightMenuModal-Description"
    >
      <span data-testid="ModalAddRoles-RightMenuModal-DescriptionRole"
        >Описание роли: </span
      ><textarea
        v-model.trim="state.description"
        data-testid="ModalAddRoles-RoleDescriptionTextarea"
      ></textarea>
    </p>
    <div
      v-if="state.hasAcess"
      class="container__out-btn-control"
      data-testid="ModalAddRoles-RightMenuModal-BtnControl"
    >
      <div
        class="btn-control out-btn-control"
        data-testid="ModalAddRoles-RightMenuModal-BtnControlOut"
      >
        <button
          class="btn-status btn-black"
          data-testid="ModalAddRoles-SaveButton"
          @click="addEditRole"
        >
          Сохранить
        </button>
        <button
          class="btn-status"
          data-testid="ModalAddRoles-CancelButton"
          @click="
            () => {
              destroyModalF();
            }
          "
        >
          Отменить
        </button>
      </div>
    </div>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /dolznuser
 * [DiscoveryConditions]:
 * Кликнул на 'Создать"
 */

import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { IModalAddRolesProps } from '@/components/DolznUser/interfaces/interfaces';
import { ActionsEnum } from '@/layouts/enums/enums';

const authStore = useAuthStore();
const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalAddRolesProps>(), {});

const state = reactive({
  inputs: '',
  description: '',
  openModal: false,
  titleapp: 'Добавление',
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'positionEmployees',
      true
    )
  )
});

const destroyModalF = (): void => {
  state.openModal = false;
};

const addEditRole = () => {
  if (state.inputs.length > 3 && state.description.length < 1000) {
    if (props.parametrs.type === ActionsEnum.create) {
      emits('unmount', {
        type: 'create',
        dolzn: state.inputs,
        description: state.description
      });
    } else if (props.parametrs.type === ActionsEnum.update) {
      emits('unmount', {
        type: 'edit',
        id: props.parametrs.id,
        dolzn: state.inputs,
        description: state.description
      });
    }
    destroyModalF();
  } else {
    emits('unmount', {
      type: 'error',
      message: 'Слишком короткое наименование'
    });
  }
};

onMounted(() => {
  if (props.parametrs.type === ActionsEnum.create) return 0;

  state.titleapp = 'Редактирование';
  state.inputs = props.parametrs.name;
  state.description = props.parametrs.description;
  state.openModal = true;
});
</script>

<style scoped>
.right-menu-p > input {
  width: 70%;
}

.right-menu-p__description {
  position: relative;
  display: flex;
  align-items: flex-start;
  flex-direction: column;
}

.right-menu-p__description > textarea {
  width: 95%;
  resize: none;
}
</style>
