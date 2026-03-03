<template>
  <ModalRight
    class="modal-roles"
    width="587px"
    :open
    @unmount-close="handleCancel"
  >
    <template #title>{{ titleLabel }} должности</template>

    <template #default>
      <div class="modal-roles__label-wrapper">
        <div class="modal-roles__label">Наименование:</div>

        <YInput
          v-model="state.form.name"
          class="modal-roles__input minor"
          placeholder="Например: Слесарь"
          @change="checkNameExistingHandle"
        />
      </div>

      <div class="modal-roles__label-wrapper">
        <div class="modal-roles__sub-title">Описание роли</div>

        <YTextarea
          v-model="state.form.description"
          class="modal-roles__textarea minor"
          placeholder="Введите описание"
        />
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-roles__buttons"
        data-testid="modalRoles-Content-Buttons"
      >
        <YButton
          data-testid="modalRoles-Content-Button-1"
          type="outline"
          autofocus
          @click="handleCancel"
        >
          Отменить
        </YButton>
        <YButton
          data-testid="modalRoles-Content-Button-2"
          @click="handleAction"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /settings/dolznuser Должности сотрудников
 * [DiscoveryConditions]:
 * Кликнул на "Добавить" или "Редактировать"
 */

import {
  IModalAddRolesEmit,
  IModalAddRolesProps
} from '@/components/DolznUser/interfaces/interfaces';
import { ActionsEnum } from '@/layouts/enums/enums';
import ModalRight from '@/UI/ModalRight.vue';
import { checkNameExistingHandleUtilit, showMessage } from '@/utils';
import { computed, reactive, watch } from 'vue';


const props = defineProps<IModalAddRolesProps>();
const emit = defineEmits<IModalAddRolesEmit>();

const titleLabel = computed(() =>
  props.parametrs.type === ActionsEnum.create ? 'Добавление' : 'Редактирование'
);

const state = reactive<{
  form: {
    name: string;
    description: string;
  };
  hashObjet: any;
}>({
  hashObjet: {},
  form: {
    description: '',
    name: ''
  }
});

watch(
  () => props.open,
  () => {
    const isUpdate = props.parametrs.type === ActionsEnum.update;
    if (props.parametrs.role && isUpdate) {
      const role = props.parametrs.role;
      state.form = {
        description: role.description,
        name: role.name
      };
    }

    if (props.open) {
      state.form.name = isUpdate ? props.parametrs.role.name || '' : '';
      state.form.description = isUpdate
        ? props.parametrs.role.description || ''
        : '';
    } else {
      state.hashObjet = {};
    }
  }
);

const checkNameExistingHandle = async (): Promise<boolean> => {
  const result = await checkNameExistingHandleUtilit(
    state.form.name,
    state.hashObjet,
    () =>
      {
        
      },
    props.parametrs?.role?.id
  );

  return result;
};

const handleCancel = (): void => {
  emit('unmount-cancel');
};

const handleAction = async (): Promise<void> => {
  if (state.form.name.length < 2) {
    showMessage('', 'Слишком короткое наименование', 'w');
    return;
  }
  const result = await checkNameExistingHandle();

  if (result) {
    emit('unmount-action', state.form);
    emit('unmount-cancel');
  }
};
</script>

<style scoped>
.modal-roles__label-wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: #181818;
}

.modal-roles__sub-title {
  font-size: 18px;
  color: #000000;
}
.modal-roles__textarea :deep(textarea.input-yui-kit__input) {
  height: 127px;
}

.modal-roles__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
