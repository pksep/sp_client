<template>
  <ModalRight
    v-bind="props"
    class="template-item-modal"
    :data-testid="`${props.dataTestid}`"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-unmounted="unmountUnmounted"
  >
    <template #title>
      <slot name="title"> </slot>
    </template>

    <template #default>
      <div
        id="template-item-modal__content"
        class="template-item-modal__content"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <slot />

        <div
          class="template-item-modal__row"
          :data-testid="`${props.dataTestid}-Content-Row`"
        >
          <ContrastBlock
            class="template-item-modal__content-wrapper"
            :data-testid="`${props.dataTestid}-Content-Row-ContrastBlock`"
          >
            <div
              class="template-item-modal__block"
              :data-testid="`${props.dataTestid}-Content-Row-ContrastBlock-Block1`"
            >
              <div
                class="template-item-modal__block-title"
                :data-testid="`${props.dataTestid}-Content-Row-ContrastBlock-Block1-Title`"
              >
                Медиа файлы
              </div>

              <AttachFileComponent
                v-if="isEdit || state.documents.length"
                v-model="state.documents"
                :data-testid="`${props.dataTestid}-Content-Row-ContrastBlock-Block-AttachFileComponent`"
                :editable="isEdit"
              />

              <div
                v-else
                class="template-item-modal__block-info"
                :data-testid="`${props.dataTestid}-Content-Row-ContrastBlock-Block-Info`"
              >
                Файлы отсутствуют
              </div>
            </div>
          </ContrastBlock>

          <div
            class="template-item-modal__block"
            :data-testid="`${props.dataTestid}-Content-Row-Block2`"
          >
            <div
              class="template-item-modal__block-title"
              :data-testid="`${props.dataTestid}-Content-Row-Block2-Title`"
            >
              Описание/Примечание
            </div>

            <YTextarea
              v-model="state.description"
              class="template-item-modal__description minor"
              :data-testid="`${props.dataTestid}-Content-Row-Block2-Textarea`"
              :placeholder
              :readonly="!isEdit"
            />
          </div>
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        class="template-item-modal__bottom"
        :data-testid="`${props.dataTestid}-Bottom`"
      >
        <div
          class="template-item-modal__buttons"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsLeft`"
        />

        <div
          class="template-item-modal__buttons"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter`"
        >
          <YButton
            class="template-item-modal__button"
            type="outline"
            autofocus
            :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter-Cancel`"
            @click="unmountClose"
          >
            Отменить
          </YButton>

          <YButton
            class="template-item-modal__button"
            :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter-Save`"
            :disabled="isActionDisabled"
            @click="unmountSave"
          >
            {{ actionLabel }}
          </YButton>
        </div>

        <div
          class="template-item-modal__buttons"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsRight`"
        >
          <YButton
            v-if="isPrint"
            class="template-item-modal__button"
            type="outline"
            disabled
            :data-testid="`${props.dataTestid}-Bottom-ButtonsRight-Print`"
            @click="unmountPrint"
          >
            <template #left-icon>
              <YIcon
                class="template-item-modal__icon"
                height="16"
                name="printer"
                width="16"
                :data-testid="`${props.dataTestid}-Bottom-ButtonsRight-Print-Icon`"
              />
            </template>

            <template #default> Печать </template>
          </YButton>
        </div>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';

import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import {
  ITemplateItemModalEmit,
  ITemplateItemModalProps
} from '@/UI/Modal/interface';
import ModalRight from '@/UI/ModalRight.vue';
import { ModelDocuments, ModelWaybill } from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';
defineOptions({
  name: 'WaybillTemplateModal'
});
const placeholder = computed(() =>
  props.isEdit ? 'Введите описание/примечание' : 'Отсутствует'
);

const props = withDefaults(defineProps<ITemplateItemModalProps>(), {
  isEdit: false,
  isPrint: true,
  isActionDisabled: false,
  actionLabel: 'Сохранить'
});
const emit = defineEmits<ITemplateItemModalEmit>();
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

const unmountSave = (): void => {
  emit('unmount-save');
};

const unmountPrint = (): void => {
  emit('unmount-print');
};

watch(
  [() => state.description, () => state.documents],
  ([description, documents]) => {
    emit('unmount-description', description);
    emit('unmount-documents', documents);
  }
);
watch(
  () => props.open,
  async () => {
    if (props.open) {
      state.description = props.description;
      state.documents = props.documents;
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.template-item-modal__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.template-item-modal__row {
  display: flex;
  gap: 15px;
}
.template-item-modal__row > * {
  width: clamp(510px, 40.6%, 700px);
}
.template-item-modal__content-wrapper {
  align-self: flex-start;
  --background-attachment: var(--background-light-color);
  --background: var(--white);
}
:deep(.template-item-modal__content-wrapper label.dnd-yui-kit__label) {
  --background: var(--white);
}
.template-item-modal__block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.template-item-modal__block .template-item-modal__block-title {
  font-size: 18px;
  color: var(--text-color);
}
:deep(fieldset.template-item-modal__description textarea.input-yui-kit__input) {
  height: 112px;
}

.template-item-modal__bottom {
  display: flex;
  gap: 20px;
  justify-content: space-between;
}

.template-item-modal__buttons {
  display: flex;
  justify-content: center;
  flex: 1 1 0;
  gap: 20px;
}

.template-item-modal__buttons:last-child {
  justify-content: flex-end;
}
</style>
