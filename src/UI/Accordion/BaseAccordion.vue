<template>
  <div class="base-accordion" data-testId="BaseAccordion">
    <div class="base-accordion__header" data-testId="BaseAccordion-Header">
      <AccordionButton
        class="base-accordion__accordion-button"
        type="white"
        :is-open="state.isOpen"
        @click="handleToggle"
      />

      <div class="base-accordion__label" data-testId="BaseAccordion_Label">
        <slot name="title" />
      </div>
    </div>

    <template v-if="state.isOpen">
      <div
        class="base-accordion__delimetr"
        data-testId="BaseAccordion-Delimetr"
      />

      <slot name="default" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { IBaseAccordionProps } from '@/UI/Accordion/interface';
import AccordionButton from '@/UI/AccordionButton.vue';
import { reactive } from 'vue';

defineOptions({
  name: 'BaseAccordion'
});

const props = withDefaults(defineProps<IBaseAccordionProps>(), {
  isOpen: false
});

const state = reactive<{
  isOpen: boolean;
}>({
  isOpen: props.isOpen
});

const handleToggle = (): void => {
  state.isOpen = !state.isOpen;
};
</script>

<style scoped>
.base-accordion {
  padding: 15px;

  display: flex;
  flex-direction: column;
  gap: 20px;

  border-radius: 5px;

  background-color: var(--background-light-color);
}
.base-accordion__header {
  display: flex;
  align-items: center;
  gap: 15px;
}

.base-accordion__accordion-button {
  --size: 45px;
}

.base-accordion__label {
  font-size: 18px;
}

.base-accordion__delimetr {
  width: 100%;
  height: 1px;
  background-color: var(--border-color);
}
</style>
