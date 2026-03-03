<template>
  <ModalRight
    v-bind="props"
    class="template-modal-order-suppliers"
    width="1255px"
    :data-testid="`${props.dataTestid}`"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
  >
    <template #title><slot name="title" /></template>

    <template #default>
      <slot />
    </template>

    <template #bottom>
      <div
        class="template-modal-order-suppliers__bottom"
        :data-testid="`${props.dataTestid}-Bottom`"
      >
        <div
          class="template-modal-order-suppliers__buttons"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsLeft`"
        />

        <div
          class="template-modal-order-suppliers__buttons"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter`"
        >
          <YButton
            class="template-modal-order-suppliers__button"
            type="outline"
            :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter-Cancel`"
            @click="unmountClose"
          >
            Отменить
          </YButton>

          <YButton
            class="template-modal-order-suppliers__button"
            :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter-Save`"
            :disabled="actionDisabled"
            @click="unmountSave"
          >
            В производство
          </YButton>
        </div>

        <div
          class="template-modal-order-suppliers__buttons"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsRight`"
        >
          <YButton
            v-if="isCanPrint"
            class="template-modal-order-suppliers__button"
            type="outline"
            disabled
            :data-testid="`${props.dataTestid}-Bottom-ButtonsRight-Print`"
            @click="unmountPrint"
          >
            <template #left-icon>
              <YIcon
                class="template-modal-order-suppliers__icon"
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
import {
  ITemplateModalOrderSuppliersEmit,
  ITemplateModalOrderSuppliersProps
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';

defineOptions({
  name: 'TemplateModalOrderSuppliers'
});

const props = withDefaults(defineProps<ITemplateModalOrderSuppliersProps>(), {
  actionDisabled: false,
  isCanPrint: false,
  dataTestid: 'TemplateModalOrderSuppliers'
});
const emit = defineEmits<ITemplateModalOrderSuppliersEmit>();

const unmountPrint = (): void => emit('unmount-print');

const unmountClose = (): void => emit('unmount-close');

const unmountEndAnimation = (): void => emit('unmount-end-animation');

const unmountSave = (): void => emit('unmount-save');
</script>

<style scoped>
.template-modal-order-suppliers__bottom {
  display: flex;
  gap: 20px;
  justify-content: space-between;
}

.template-modal-order-suppliers__buttons {
  display: flex;
  justify-content: center;
  flex: 1 1 0;
  gap: 20px;
}

.template-modal-order-suppliers__buttons:last-child {
  justify-content: flex-end;
}
</style>
