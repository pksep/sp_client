<template>
  <div
    class="accordion"
    :class="accordionClass"
    :data-testid="`${props.dataTestid}-Accordion`"
  >
    <div
      class="accordion__summary"
      :data-testid="`${props.dataTestid}-Accordion-Summary`"
      @click="handleToggle"
    >
      <AccordionButton
        class="accordion__summary-button"
        :data-testid="`${props.dataTestid}-Accordion-Button`"
        :is-open="opened"
      />
      <h3 v-if="title" :data-testid="`${props.dataTestid}-Title`">
        {{ props.title }}
      </h3>
    </div>
    <transition name="fade">
      <div
        v-show="opened"
        class="accordion__content"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <hr :data-testid="`${props.dataTestid}-Accordion-Hr`" />
        <slot />
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import AccordionButton from '@/UI/AccordionButton.vue';
import { checlMinusTd } from '@/workers';
import {
  BadAccordionProps,
  IAccordionEmit
} from '@/UI/Accordion/interfaces/interfaces';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';

const props = withDefaults(defineProps<BadAccordionProps>(), {
  dataTestid: 'AccordionNoNative',
  type: AccordionTypeEnum.default,
  open: false
});

const emit = defineEmits<IAccordionEmit>();

const accordionClass = computed(() => [
  {
    accordion_white: props.type === AccordionTypeEnum.white,
    accordion_minor: props.type === AccordionTypeEnum.minor,
    accordion_open: opened.value
  }
]);
const opened = ref(props.open);

const unmountToggle = (): void => {
  emit('unmount-toggle', opened.value);
};

watch(
  () => props.open,
  () => {
    opened.value = props.open;
  }
);

watch(opened, async val => {
  if (val) {
    await nextTick();
    checlMinusTd();
  }
});

const handleToggle = () => {
  opened.value = !opened.value;
  unmountToggle();
};

onMounted(() => {
  opened.value = !!props.open;
});
</script>

<style scoped>
.accordion {
  --size-accordion-button: 45px;
  --accordion-button-background-color: var(--white);
  background-color: var(--background-light-color);
  padding: var(--accordion-padding, 15px);
  border-radius: 5px;
}

.accordion__summary {
  display: flex;
  align-items: center;
  gap: var(--accordion-gap, 10px);
  cursor: pointer;

  & h3 {
    color: var(--primary-color);
    margin: 0;
    font-size: 18px;
    font-weight: var(--accordion-title-font-weight, 700);
  }
}

.accordion_white {
  background-color: var(--white);
  --accordion-button-background-color: var(--background-light-color);
  --accordion-delimetr-color: var(--border-color);
}

.accordion_minor {
  background-color: var(--background-light-color);
  --accordion-button-background-color: var(--white);
}

.accordion_white h3 {
  color: var(--text-color);
}

.accordion_minor h3 {
  color: var(--text-color);
  font-weight: 400;
}

.accordion__content hr {
  height: 1px;
  width: 100%;
  margin: 0;
  background-color: var(--accordion-delimetr-color, var(--border-color));
  border: none;
}

.accordion__content {
  margin-top: 15px;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.fade-enter-active {
  transition: all 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
