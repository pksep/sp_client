<template>
  <ModalRight
    class="modal-equipment"
    width="589px"
    :data-testid="dataTestid"
    :open
    @unmount-close="handleCancel"
  >
    <template #title>
      {{ state.labelAction }} {{ state.labelType }} оборудования
    </template>

    <template #default>
      <div
        class="modal-equipment__content"
        data-testid="ModalAddEditEquipment-Content"
      >
        <div
          v-if="props.parametrs.parent"
          class="modal-equipment__type"
          data-testid="ModalAddEditEquipment-Content-Type"
        >
          <span
            class="modal-equipment__span"
            data-testid="ModalAddEditEquipment-Content-Type-Span"
          >
            Тип:
          </span>
          {{ props.parametrs.parent.name }}
        </div>

        <div
          class="modal-equipment__label"
          data-testid="ModalAddEditEquipment-Content-Label"
        >
          <div
            class="modal-equipment__label-text"
            data-testid="ModalAddEditEquipment-Content-LabelText"
          >
            Наименование:
          </div>

          <YInput
            v-model="state.nameEquipment"
            class="minor"
            placeholder="Введите наименование"
            @change="checkNameExistingHandle"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        v-if="state.hasAcess"
        class="modal-equipment__buttons"
        data-testid="ModalAddEditEquipment-Content-Buttons"
      >
        <YButton
          data-testid="ModalAddEditEquipment-Content-Buttons-Button-1"
          type="outline"
          autofocus
          @click="handleCancel"
          >Отменить</YButton
        >
        <YButton
          data-testid="ModalAddEditEquipment-Content-Buttons-Button-2"
          @click="handleSave"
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
 * /baseoborud
 * [DiscoveryConditions]:
 * Кликнул на 'Создать"
 */

import { computed, ComputedRef, reactive, watch } from 'vue';
import { checkNameExistingHandleUtilit, showMessage } from '@/utils';
import { TypeSubTypeEntities } from '@pksep/zod-shared';
import { useAuthStore } from '@/stores/auth';
import {
  IModalAddEditEquipmentEmit,
  IModalAddEditEquipmentProps
} from '@/components/Equipment/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { useEquipmentStore } from '@/stores/equipment';

const authStore = useAuthStore();
const equipmentStore = useEquipmentStore();

const emit = defineEmits<IModalAddEditEquipmentEmit>();
const props = withDefaults(defineProps<IModalAddEditEquipmentProps>(), {});

const state = reactive<{
  nameEquipment: string;
  hashObjet: any;
  hasAcess: ComputedRef<boolean>;
  labelAction: ComputedRef<string>;
  labelType: ComputedRef<string>;
}>({
  hashObjet: {},
  nameEquipment: '',
  hasAcess: authStore.hasRoleAccess('baseEquipment', 'changeEverything'),
  labelAction: computed(() => {
    let label: 'Создание' | 'Редактирование' = 'Создание';
    if (props.parametrs?.type !== 'create') label = 'Редактирование';
    return label;
  }),
  labelType: computed(() => {
    let label: 'типа' | 'подтипа' = 'типа';
    if (props.parametrs.equipment === TypeSubTypeEntities.subtype)
      label = 'подтипа';
    return label;
  })
});

watch(
  () => props.open,
  () => {
    if (props.open) {
      state.nameEquipment = props.parametrs?.data?.name || '';
    } else {
      state.hashObjet = {};
    }
  }
);

const handleCancel = (): void => {
  emit('unmount-close');
};

const checkNameExistingHandle = async (): Promise<boolean> => {
  const result = await checkNameExistingHandleUtilit(
    state.nameEquipment,
    state.hashObjet,
    () =>
      equipmentStore.checkNameExisting({
        name: state.nameEquipment,
        type: props.parametrs.equipment
      }),
    props.parametrs?.data?.id
  );

  return result;
};

const handleSave = async (): Promise<void> => {
  if (state.nameEquipment.length < 3) {
    showMessage('', 'Слишком короткое наименование', 'w');
    return;
  }

  const result = await checkNameExistingHandle();
  if (result) {
    emit('unmount-action', {
      action: props.parametrs.type,
      name: state.nameEquipment,
      type: props.parametrs.equipment
    });

    emit('unmount-close');
  }
};
</script>

<style scoped>
.modal-equipment__content,
.modal-equipment__label,
.modal-equipment__radios {
  display: flex;
  flex-direction: column;
}

.modal-equipment__content {
  gap: 20px;
  color: #181818;
}

.modal-equipment__label {
  gap: 10px;
}

.modal-equipment__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.modal-equipment__type {
  font-size: 18px;
  color: #282828;
}

.modal-equipment__span {
  color: var(--primary-color);
}

.modal-equipment__row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.modal-equipment__label-radio {
  display: flex;
  gap: 10px;
  align-items: center;

  font-size: 16px;
}
</style>
