<template>
  <ModalRight
    class="modal-instrument"
    width="589px"
    :data-testid="dataTestid"
    :open
    @unmount-close="handleCancel"
  >
    <template #title>
      {{ state.labelAction }} {{ state.labelType }} инструмента или оснастки
    </template>

    <template #default>
      <div
        class="modal-instrument__content"
        data-testid="ModalAddEditInstrument-Content"
      >
        <div
          v-if="props.parametrs.parent"
          class="modal-instrument__type"
          data-testid="ModalAddEditInstrument-Content-Type"
        >
          <span
            class="modal-instrument__span"
            data-testid="ModalAddEditInstrument-Content-Type-Span"
          >
            Тип:
          </span>
          {{ props.parametrs.parent.name }}
        </div>

        <div
          class="modal-instrument__label"
          data-testid="ModalAddEditInstrument-Content-Label"
        >
          <div
            class="modal-instrument__label-text"
            data-testid="ModalAddEditInstrument-Content-LabelText"
          >
            Наименование:
          </div>

          <YInput
            v-model="state.nameInstrument"
            class="minor"
            placeholder="Введите наименование"
            @change="checkNameExistingHandle"
          />
        </div>

        <div v-if="!props.parametrs.parent" class="modal-instrument__row">
          <div class="modal-instrument__label-radio">
            <div class="modal-instrument__name">Инструмент</div>

            <YRadio
              v-model="state.instanceType"
              class="modal-instrument__radio"
              name="instance"
              :value="InstansTypeInstrument.tools"
            />
          </div>

          <div class="modal-instrument__label-radio">
            <div class="modal-instrument__name">Оснастка</div>

            <YRadio
              v-model="state.instanceType"
              class="modal-instrument__radio"
              name="instance"
              :value="InstansTypeInstrument.accessories"
            />
          </div>

          <div class="modal-instrument__label-radio">
            <div class="modal-instrument__name">Мерительный инструмент</div>

            <YRadio
              v-model="state.instanceType"
              class="modal-instrument__radio"
              name="instance"
              :value="InstansTypeInstrument.measuringTools"
            />
          </div>
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        v-if="state.hasAcess"
        class="modal-instrument__buttons"
        data-testid="ModalAddEditInstrument-Content-Buttons"
      >
        <YButton
          data-testid="ModalAddEditInstrument-Content-Buttons-Button-1"
          type="outline"
          autofocus
          @click="handleCancel"
          >Отменить</YButton
        >
        <YButton
          data-testid="ModalAddEditInstrument-Content-Buttons-Button-2"
          @click="handleSave"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import { computed, ComputedRef, reactive, watch } from 'vue';
import {
  IModalAddEditInstrumentProps,
  IModalTypeEmit
} from '@/components/Instrument/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { InstansTypeInstrument } from '@pksep/zod-shared';
import { checkNameExistingHandleUtilit, showMessage } from '@/utils';
import { ActionsEnum } from '@/layouts/enums/enums';
import { useInstrumentStore } from '@/stores/instrument';

defineOptions({
  name: 'ModalAddEditInstrument'
});
const authStore = useAuthStore();
const instrumentStore = useInstrumentStore();

const props = defineProps<IModalAddEditInstrumentProps>();
const emit = defineEmits<IModalTypeEmit>();

const state = reactive<{
  hashObjet: any;
  nameInstrument: string;
  instanceType: InstansTypeInstrument;
  labelAction: ComputedRef<string>;
  labelType: ComputedRef<string>;
  hasAcess: ComputedRef<boolean>;
}>({
  hashObjet: {},
  nameInstrument: '',
  instanceType:
    props.parametrs?.data?.instance_type || InstansTypeInstrument.tools,
  hasAcess: authStore.hasRoleAccess('baseTools', 'changeEverything'),
  labelAction: computed(() => {
    let label: 'Создание' | 'Редактирование' = 'Создание';
    if (props.parametrs?.type !== ActionsEnum.create) label = 'Редактирование';
    return label;
  }),
  labelType: computed(() => {
    let label: 'типа' | 'подтипа' = 'типа';
    if (props.parametrs.parent) label = 'подтипа';
    return label;
  })
});

watch(
  () => props.open,
  () => {
    if (props.open) {
      state.nameInstrument = props.parametrs?.data?.name || '';
    } else {
      state.hashObjet = {};
    }
  }
);

const checkNameExistingHandle = async (): Promise<boolean> => {
  const result = await checkNameExistingHandleUtilit(
    state.nameInstrument,
    state.hashObjet,
    () =>
      instrumentStore.checkNameExisting({
        name: state.nameInstrument,
        type: props.parametrs.instrument
      }),
    props.parametrs?.data?.id
  );

  return result;
};

const handleCancel = (): void => {
  emit('unmount-close');
};

const handleSave = async (): Promise<void> => {
  if (state.nameInstrument.length < 3) {
    showMessage('', 'Слишком короткое наименование', 'w');
    return;
  }
  const result = await checkNameExistingHandle();
  if (result) {
    emit('unmount-action', {
      action: props.parametrs.type,
      instance_type: state.instanceType,
      name: state.nameInstrument,
      type: props.parametrs.instrument
    });

    emit('unmount-close');
  }
};
</script>

<style scoped>
.modal-instrument__content,
.modal-instrument__label,
.modal-instrument__radios {
  display: flex;
  flex-direction: column;
}

.modal-instrument__content {
  gap: 20px;
  color: #181818;
}

.modal-instrument__label {
  gap: 10px;
}

.modal-instrument__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.modal-instrument__type {
  font-size: 18px;
  color: #282828;
}

.modal-instrument__span {
  color: var(--primary-color);
}

.modal-instrument__row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.modal-instrument__label-radio {
  display: flex;
  gap: 10px;
  align-items: center;

  font-size: 16px;
}
</style>
