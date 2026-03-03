<template>
  <YModal
    v-bind="props"
    animate-type="fade"
    class="base-modal"
    @close="unmountClose"
  >
    <slot></slot>
  </YModal>
</template>

<script setup lang="ts">
import { IYModal } from '@/UI/interfaces/interfaces';
import { IBaseModalEmit } from '@/UI/Modal/interface';

defineOptions({
  name: 'BaseModal'
});
const props = withDefaults(defineProps<IYModal>(), {
  position: 'center'
});
const emit = defineEmits<IBaseModalEmit>();

const unmountClose = (): void => {
  emit('unmount-close');
};
</script>

<style scoped>
.modal-yui-kit.base-modal {
  margin-right: auto;
  min-height: auto;
  border-radius: inherit;
  background-color: transparent;
}
</style>
