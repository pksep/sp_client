<template>
  <YModal
    class="modal-confirm"
    v-bind="props"
    @close="closeModal"
    @end-animation="unmountEndAnimation"
  >
    <div
      class="modal-confirm__content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <div
        class="modal-confirm__main"
        :data-testid="`${props.dataTestid}-Content-Main`"
      >
        <h4
          v-if="$slots['title']"
          class="modal-confirm__title"
          :data-testid="`${props.dataTestid}-Content-Main-Title`"
        >
          <slot name="title"></slot>
        </h4>

        <div
          class="modal-confirm__text"
          :data-testid="`${props.dataTestid}-Content-Text`"
        >
          <slot></slot>
        </div>
      </div>

      <div
        class="modal-confirm__buttons"
        :data-testid="`${props.dataTestid}-Content-Buttons`"
      >
        <YButton
          class="modal-confirm__button"
          size="small"
          type="secondary"
          :data-testid="`${props.dataTestid}-Content-Buttons-No`"
          @click="closeModal"
        >
          {{ cancelLabel }}
        </YButton>
        <YButton
          class="modal-confirm__button"
          size="small"
          :data-testid="`${props.dataTestid}-Content-Buttons-Yes`"
          v-if="!hideConfirm"
          @click="confirm"
        >
          {{ confirmLabel }}
        </YButton>
      </div>
    </div>
  </YModal>
</template>

<script setup lang="ts">
import { IModalConfirm } from '@/UI/interfaces/interfaces';
import { onMounted, onUnmounted, reactive } from 'vue';

defineOptions({
  name: 'ModalConfirm'
});

const props = withDefaults(defineProps<IModalConfirm>(), {
  width: '492px',
  height: 'auto',
  cancelLabel: 'Нет',
  confirmLabel: 'Да',
  animateType: 'fade',
  dataTestid: 'ModalConfirm',
  position: 'center'
});

const emit = defineEmits<{
  (e: 'unmount-close'): void;
  (e: 'unmount-confirm'): void;
  (e: 'unmount-end-animation'): void;
}>();

const state = reactive<{
  openModal: boolean;
}>({
  openModal: false
});

const unmountEndAnimation = (): void => {
  emit('unmount-end-animation');
};

const closeModal = () => {
  state.openModal = false;

  emit('unmount-close');
};

const confirm = () => {
  emit('unmount-confirm');
  closeModal();
};

onUnmounted(() => {
  closeModal();
});

onMounted(() => {
  state.openModal = true;
});
</script>

<style scoped>
dialog.modal-confirm {
  --modal-confirm-vertical-padding: 20px;
  --modal-confirm-horizontal-padding: 20px;
  --ease: inherit;
  position: fixed;

  width: max-content;
  margin-right: auto;

  display: flex;
  align-items: center;
  background-color: transparent;
}

.modal-confirm__content,
.modal-confirm__main {
  display: flex;
  flex-direction: column;
}

.modal-confirm__content {
  padding: var(--modal-confirm-vertical-padding)
    var(--modal-confirm-horizontal-padding);

  justify-content: space-between;

  width: 100%;
  height: 100%;
  gap: 25px;

  background-color: var(--white, #fff);

  border-radius: 15px;
}

.modal-confirm__main {
  gap: 20px;
}

.modal-confirm__title {
  margin: 0;

  color: var(--text-color, #000);

  text-align: center;
  font-size: 20px;
  font-weight: 700;
}

.modal-confirm__text {
  margin: 0;
  text-align: center;

  color: var(--text-neutral-color);
  font-size: 14px;
  font-weight: 700;
}

.modal-confirm__buttons {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.modal-confirm__button {
  width: 170px;
  display: flex;
  justify-content: center;
}

.modal-confirm.modal-leave-active,
.modal-confirm.modal-enter-active {
  transition: all 0.2s ease;
}

.modal-confirm.modal-leave-to,
.modal-confirm.modal-enter-from {
  opacity: 0;
}

.modal-confirm.modal-leave-from,
.modal-confirm.modal-enter-to {
  opacity: 1;
}
</style>
