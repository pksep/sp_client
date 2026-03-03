<template>
  <ModalRight
    v-bind="props"
    class="waybill-template-modal"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-unmounted="unmountUnmounted"
  >
    <template #title>
      <slot name="title"> Создать приход. {{ titleLable }} </slot>
    </template>

    <template #default>
      <div
        id="waybill-template-modal__content"
        class="waybill-template-modal__content"
      >
        <slot />

        <div class="waybill-template-modal__row">
          <ContrastBlock class="waybill-template-modal__content-wrapper">
            <div class="waybill-template-modal__block">
              <div class="waybill-template-modal__block-title">Медиа файлы</div>

              <AttachFileComponent
                v-if="isEdit || state.documents.length"
                v-model="state.documents"
                :editable="isEdit"
              />

              <div v-else class="waybill-template-modal__block-info">
                Файлы отсутствуют
              </div>
            </div>
          </ContrastBlock>

          <div class="waybill-template-modal__block">
            <div class="waybill-template-modal__block-title">
              Описание/Примечание
            </div>

            <YTextarea
              v-model="state.description"
              class="waybill-template-modal__description minor"
              :placeholder
              :readonly="!isEdit"
            />
          </div>
        </div>
      </div>
    </template>

    <template v-if="$slots['bottom']" #bottom>
      <slot name="bottom" />
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import {
  IWaybillTamplateModalEmit,
  IWaybillTemplateModalProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { useWaybillsStore } from '@/stores/waybills';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { ModelDocuments, ModelWaybill } from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';

defineOptions({
  name: 'WaybillTemplateModal'
});

const waybillStore = useWaybillsStore();

const placeholder = computed(() =>
  props.isEdit ? 'Введите описание/примечание' : 'Отсутствует'
);

// Заголовое модального окна
const titleLable = computed(() => {
  if (state.lastWaybill)
    return `Накладная № ${state.lastWaybill.id + 1} от ${new Date().toLocaleDateString('ru-RU')}`;

  return '';
});

const props = withDefaults(defineProps<IWaybillTemplateModalProps>(), {
  isEdit: false
});

const emit = defineEmits<IWaybillTamplateModalEmit>();
const slots = defineSlots();

const state = reactive<{
  description: string;
  lastWaybill: ModelWaybill | null;
  documents: ModelDocuments[];
}>({
  description: '',
  documents: [],
  lastWaybill: null
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountUnmounted = (): void => {
  emit('unmount-unmounted');
};

const unmountEndAnimation = (): void => {
  emit('unmount-end-animation');
};

watch([() => props.description, () => props.documents], () => {
  state.description = props.description;
  state.documents = props.documents;
});

watch(
  [() => state.description, () => state.documents],
  ([description, documents]) => {
    emit('unmount-description', description);
    emit('unmount-documents', documents);
  }
);

watch([() => props.documents, () => props.description], () => {
  state.description = props.description;
  state.documents = props.documents;
});

watch(
  () => props.open,
  async () => {
    if (props.open) {
      state.description = props.description;
      state.documents = props.documents;

      // получаем последнию накладную при отсутствие переданного title
      if (!slots.title)
        state.lastWaybill = await waybillStore.fetchGetLastWaybill();
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.waybill-template-modal__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.waybill-template-modal__row {
  display: flex;
  gap: 15px;
}

.waybill-template-modal__row > * {
  width: clamp(510px, 40.6%, 700px);
}

.waybill-template-modal__content-wrapper {
  align-self: flex-start;
  --background-attachment: var(--background-light-color);
  --background: var(--white);
}

:deep(.waybill-template-modal__content-wrapper label.dnd-yui-kit__label) {
  --background: var(--white);
}

.waybill-template-modal__block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.waybill-template-modal__block .waybill-template-modal__block-title {
  font-size: 18px;
  color: var(--text-color);
}

:deep(
    fieldset.waybill-template-modal__description textarea.input-yui-kit__input
  ) {
  height: 112px;
}
</style>
