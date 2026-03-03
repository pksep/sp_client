<template>
  <Transition :name="transitionName">
    <slot></slot>
  </Transition>
</template>

<script setup lang="ts">
import { IShiftTransitionProps } from '@/UI/Transitions/interface';
import { computed, TransitionHooks } from 'vue';

defineOptions({
  name: 'DefaultTransition'
});
const props = withDefaults(defineProps<IShiftTransitionProps>(), {
  typeShift: 'right'
});
defineEmits<TransitionHooks>();

const transitionName = computed(() => `shift-${props.typeShift}`);
</script>

<style>
.shift-left-leave-active,
.shift-left-enter-active,
.shift-right-leave-active,
.shift-right-enter-active,
.shift-top-leave-active,
.shift-top-enter-active,
.shift-bottom-leave-active,
.shift-bottom-enter-active {
  transition: all 0.2s ease;
}

.shift-left-enter-from,
.shift-left-leave-to,
.shift-right-enter-from,
.shift-right-leave-to,
.shift-top-enter-from,
.shift-top-leave-to,
.shift-bottom-enter-from,
.shift-bottom-leave-to {
  opacity: 0;
}
.shift-left-enter-from,
.shift-left-leave-to {
  transform: translate(-10px, 0);
}

.shift-right-enter-from,
.shift-right-leave-to {
  transform: translate(10px, 0);
}

.shift-top-enter-from,
.shift-top-leave-to {
  transform: translate(0, 10px);
}

.shift-top-enter-from,
.shift-top-leave-to {
  transform: translate(0, -10px);
}

.shift-left-enter-to,
.shift-left-leave-from,
.shift-right-enter-to,
.shift-right-leave-from,
.shift-top-enter-to,
.shift-top-leave-from,
.shift-bottom-enter-to,
.shift-bottom-leave-from {
  opacity: 1;
  transform: translate(0, 0);
}
</style>
