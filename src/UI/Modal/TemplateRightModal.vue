<template>
  <ModalRight
    v-bind="props"
    class="template-right-modal"
    :data-testid="`${props.dataTestid}`"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-unmounted="unmountUnmounted"
  >
    <template #title><slot name="title" /></template>

    <template #default>
      <slot />
    </template>

    <template #bottom>
      <div
        class="template-right-modal__bottom"
        :data-testid="`${props.dataTestid}-Bottom`"
      >
        <slot name="left-buttons">
          <div
            class="template-right-modal__buttons"
            :data-testid="`${props.dataTestid}-Bottom-LeftButtons`"
          ></div>
        </slot>

        <slot name="center-buttons">
          <div
            class="template-right-modal__buttons"
            :data-testid="`${props.dataTestid}-Bottom-CenterButtons`"
          >
            <YButton
              class="template-right-modal__button"
              type="outline"
              :data-testid="`${props.dataTestid}-Bottom-CenterButtons-Cancel`"
              @click="unmountClose"
            >
              Отменить
            </YButton>

            <YButton
              class="template-right-modal__button"
              :data-testid="`${props.dataTestid}-Bottom-CenterButtons-Save`"
              :disabled="!isActiveAction"
              @click="unmountAction"
            >
              {{ props.actionLable }}
            </YButton>
          </div>
        </slot>

        <slot name="right-buttons">
          <div
            class="template-right-modal__buttons"
            :data-testid="`${props.dataTestid}-Bottom-RightButtons`"
          >
            <YButton
              v-if="isShowPrint"
              class="template-right-modal__button"
              :data-testid="`${props.dataTestid}-Bottom-RightButtons-Print`"
              :disabled="!isActivePrint"
              @click="unmountPrint"
            >
              <template #left-icon>
                <YIcon
                  class="template-right-modal__icon"
                  height="16"
                  name="printer"
                  width="16"
                  :data-testid="`${props.dataTestid}-Bottom-RightButtons-Print-Icon`"
                />
              </template>

              <template #default> Печать </template>
            </YButton>
          </div>
        </slot>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import {
  ITemplateRightModalEmit,
  ITemplateRightModalProps
} from '@/UI/Modal/interface';
import ModalRight from '@/UI/ModalRight.vue';

defineOptions({
  name: 'TemplateRightModal'
});

const props = withDefaults(defineProps<ITemplateRightModalProps>(), {
  actionLable: 'Сохранить',
  dataTestid: 'TemplateRightModal',
  isShowPrint: false,
  isActiveAction: true,
  isActivePrint: false,
  loader: false
});

const emit = defineEmits<ITemplateRightModalEmit>();

const unmountPrint = (): void => emit('unmount-print');
const unmountAction = (): void => emit('unmount-action');
const unmountClose = (): void => emit('unmount-close');
const unmountEndAnimation = (): void => emit('unmount-end-animation');
const unmountUnmounted = (): void => emit('unmount-unmounted');
</script>

<style scoped>
.template-right-modal__bottom {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.template-right-modal__bottom > * {
  display: flex;
  gap: 20px;
  flex: 1 1 0;
}

.template-right-modal__bottom > *:nth-child(2) {
  justify-content: center;
}

.template-right-modal__bottom > *:last-child {
  justify-content: flex-end;
}
</style>
