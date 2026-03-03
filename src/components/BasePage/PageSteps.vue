<template>
  <div class="page-steps">
    <div v-for="n in stepsCount" :key="n">
      <Transition :name="activeStep > prevStepRef ? 'slide-down' : 'slide-up'">
        <div v-show="activeStep === n">
          <slot
            :name="String(n)"
            :setConfig="
              cfg => {
                slotConfigs[n] = cfg;
              }
            "
          />
        </div>
      </Transition>
    </div>

    <div class="page-steps__buttons" :style="{ left: `${props.translateX}px` }">
      <YButton
        class="page-steps__button center_block"
        size="small"
        type="ghost"
        :disabled="activeStep === 1 || disabledPrevComputed"
        @click="prevStep"
      >
        <YIcon height="24" name="step-arrow-up" width="24" />
      </YButton>
      <YButton
        class="page-steps__button center_block"
        size="small"
        type="ghost"
        :disabled="activeStep === stepsCount || disabledNextComputed"
        @click="nextStep"
      >
        <YIcon height="24" name="step-arrow-down" width="24" />
      </YButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, useSlots } from 'vue';
import { IPageStepsProps } from '@/components/BasePage/interfaces/interfaces';

const slots = useSlots();
const stepsCount = Object.keys(slots).length;

const activeStep = ref(1);
const prevStepRef = ref(1);

const emit = defineEmits<{
  (e: 'update:step', step: number): void;
  (e: 'stepChange', step: number): void;
}>();

const props = withDefaults(defineProps<IPageStepsProps>(), {
  translateX: 0
});

const slotConfigs: Record<
  number,
  { disabledPrev?: boolean; disabledNext?: boolean }
> = {};

const disabledNextComputed = computed(
  () => props.disabledNext || slotConfigs[activeStep.value]?.disabledNext
);

const disabledPrevComputed = computed(
  () => props.disabledPrev || slotConfigs[activeStep.value]?.disabledPrev
);

const nextStep = () => {
  if (
    activeStep.value < stepsCount &&
    !slotConfigs[activeStep.value]?.disabledNext
  ) {
    prevStepRef.value = activeStep.value;
    activeStep.value++;
    emit('update:step', activeStep.value);
    emit('stepChange', activeStep.value);
  }
};

const prevStep = () => {
  if (activeStep.value > 1 && !slotConfigs[activeStep.value]?.disabledPrev) {
    prevStepRef.value = activeStep.value;
    activeStep.value--;
    emit('update:step', activeStep.value);
    emit('stepChange', activeStep.value);
  }
};

const goToStep = (index: number) => {
  if (index >= 1 && index <= stepsCount) {
    prevStepRef.value = activeStep.value;
    activeStep.value = index;
    emit('update:step', activeStep.value);
    emit('stepChange', activeStep.value);
  }
};

// Expose functions to parent
defineExpose({
  nextStep,
  prevStep,
  goToStep,
  activeStep,
  slotConfigs
});
</script>

<style scoped>
.page-steps__buttons {
  box-shadow: 0 0 22px 0 #00000012;
  padding: 5px;
  display: grid;
  gap: 5px;
  width: 40px;
  height: 75px;
  background-color: white;
  border-radius: 10px;
  position: absolute;
  top: calc(50vh - 50px);
  z-index: 99;
}
.page-steps__buttons > button {
  width: 30px;
  min-height: 30px;
  height: 30px;
  padding: 3px;

  &.disabled-yui-kit {
    background: transparent;
    color: var(--text-light-color);
  }
}

/* Slide transitions */
.slide-down-enter-active,
.slide-down-leave-active,
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.5s ease;
}

.slide-up-enter-from,
.slide-down-leave-to {
  transform: translateY(-100vh);
  height: 0;
}
.slide-down-enter-from,
.slide-up-leave-to {
  transform: translateY(100vh);
  height: 0;
}

.slide-down-leave-to,
.slide-up-leave-to {
  height: 0;
}

.slide-up-enter-to,
.slide-up-leave-from {
  height: 0;
}
</style>
