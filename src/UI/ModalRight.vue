<template>
  <YModal
    class="modal-right right-menu-modal"
    v-bind="props"
    :data-testid="`${props.dataTestid}`"
    @close="$emit('unmount-close')"
    @end-animation="$emit('unmount-end-animation')"
    @unmounted="$emit('unmount-unmounted')"
  >
    <div
      v-if="loader"
      class="modal-right__loader-wrapper"
      :data-testid="`${props.dataTestid}-LoaderWrapper`"
    >
      <div
        class="modal-right__loader-background"
        :data-testid="`${props.dataTestid}-LoaderWrapper-LoaderBackground`"
      >
        <YLoader
          class="modal-right__loader"
          :data-testid="`${props.dataTestid}-LoaderWrapper-LoaderBackground-Loader`"
        />
      </div>
    </div>

    <div
      class="modal-right__content"
      :class="classContent"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <div
        class="modal-right__main"
        :class="classMain"
        :data-testid="`${props.dataTestid}-Main`"
      >
        <slot name="header">
          <h4
            v-if="$slots['title']"
            class="modal-right__title"
            :data-testid="`${props.dataTestid}-Main-Title`"
          >
            <slot name="title"></slot>
          </h4>
        </slot>

        <slot></slot>
      </div>

      <div
        v-if="$slots['bottom']"
        class="modal-right__bottom"
        :data-testid="`${props.dataTestid}-Bottom`"
      >
        <slot name="bottom"></slot>
      </div>
    </div>
  </YModal>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, useSlots } from 'vue';
import type { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

defineOptions({
  name: 'ModalRight'
});

const slots = useSlots();
const props = withDefaults(
  defineProps<IYModal & { loader?: boolean } & IDataTestidProp>(),
  {
    height: '100%',
    loader: false,
    dataTestid: 'ModalRight'
  }
);
const emit = defineEmits<{
  (e: 'unmount-close'): void;
  (e: 'unmount-unmounted'): void;
  (e: 'unmount-end-animation'): void;
}>();

const state = reactive<{
  openModal: boolean;
}>({
  openModal: false
});

const classMain = computed(() => [
  {
    'modal-right__main_with-bottom': Boolean(slots.bottom)
  }
]);

const classContent = computed(() => [
  {
    'modal-right__content_with-bottom': Boolean(slots.bottom)
  }
]);

const closeModal = () => {
  state.openModal = false;

  emit('unmount-close');
};

onUnmounted(() => {
  closeModal();
});

onMounted(() => {
  state.openModal = true;
});
</script>

<style scoped>
.modal-right {
  --modal-right-vertical-padding: 30px;
  --modal-right-horizontal-padding: 30px;

  border-top-left-radius: 10px;
  border-bottom-left-radius: 10px;
  width: max-content;
  & :deep(.modal-yui-kit__modal-content) {
    width: clamp(587px, 30vw, max-content);
  }
}

.modal-right__content,
.modal-right__main {
  display: flex;
  flex-direction: column;
}

.modal-right__content {
  padding: var(--modal-right-vertical-padding)
    var(--modal-right-horizontal-padding);

  justify-content: space-between;
  gap: 30px;

  width: 100%;
}

.modal-right__content_with-bottom {
  height: 100%;

  gap: 30px;
}

.modal-right__main {
  gap: 15px;
}

.modal-right__main_with-bottom {
  padding-bottom: var(--modal-right-vertical-padding);
}
.modal-right__title {
  margin: 0;
  color: var(--text-color, #000);
  font-size: 20px;
  font-weight: 700;
}

.modal-right__bottom {
  position: sticky;
  z-index: 10;
  padding: 15px;
  width: 100%;
  bottom: var(--modal-right-vertical-padding);

  background-color: var(--white);

  border-radius: 10px;
  box-shadow: 0 0 22px 0 rgba(0, 0, 0, 0.07);
}

.modal-right__loader-wrapper {
  z-index: 11;
  position: sticky;
  top: 0;
  left: 0;
  width: 100%;
  height: 0;
}

.modal-right__loader-background {
  position: absolute;
  top: 0;
  height: 100vh;
  width: 100%;

  display: flex;
  justify-content: center;
  align-items: center;

  background-color: rgba(0, 0, 0, 0.4);
}

.modal-right .modal-right__loader {
  --width: 185px;

  width: var(--width);
  height: var(--width);
  justify-content: center;
  border-radius: 16px;

  background-color: var(--white);
}
</style>
