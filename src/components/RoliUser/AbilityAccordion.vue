<template>
  <div class="ability-accordion" :class="accordionClass">
    <div class="ability-accordion__header">
      <AccordionButton
        class="ability-accordion__button"
        :is-open="state.isOpen"
        @click="toggle"
      />

      <AbilityCell
        class="ability-accordion__cell"
        :ability="access"
        :is-change-all
        @unmount-change="handleChangeParent"
      />
    </div>

    <div
      v-if="state.isOpen && isHaveChildrens"
      class="ability-accordion__accordion"
    >
      <AbilityCell
        v-for="(ability, idx) in access.childrens"
        :key="idx"
        class="ability-accordion__cell"
        :ability
        @unmount-change="access => handleChangeAccess(access, String(idx))"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import AbilityCell from '@/components/RoliUser/AbilityCell.vue';
import {
  IAbilityAccordionEmit,
  IAbilityAccordionProps
} from '@/components/RoliUser/interface/interface';
import { IAccess } from '@/stores/interfaces/roles/interface';
import AccordionButton from '@/UI/AccordionButton.vue';
import { computed, reactive, watchEffect } from 'vue';

defineOptions({
  name: 'AbilityAccordion'
});

const props = withDefaults(defineProps<IAbilityAccordionProps>(), {
  firstOpen: false,
  isChangeAll: true
});
const emit = defineEmits<IAbilityAccordionEmit>();
const isHaveChildrens = computed<boolean>(() =>
  Boolean(Object.keys(state.access.childrens ?? {}).length)
);

const accordionClass = computed(() => [
  {
    'ability-accordion_less': !props.isChangeAll
  }
]);

const state = reactive<{
  access: IAccess;
  isOpen: boolean;
}>({
  access: props.access,
  isOpen: props.firstOpen
});

watchEffect(() => {
  state.access = props.access;
});

const toggle = (): void => {
  state.isOpen = !state.isOpen;
};
const changeAllRead = (value: boolean): void => {
  for (const ability of Object.keys(state.access.childrens)) {
    state.access.childrens[ability].read = value;
  }
};

const changeAllChanges = (value: boolean): void => {
  for (const ability of Object.keys(state.access.childrens)) {
    state.access.childrens[ability].changeEverything = value;
  }
};

const handleChangeParent = (value: IAccess): void => {
  if (state.access.read !== value.read) changeAllRead(value.read);
  if (state.access.changeEverything !== value.changeEverything)
    changeAllChanges(value.changeEverything);

  state.access.read = value.read;
  state.access.changeEverything = value.changeEverything;

  unmountChange();
};

const handleChangeAccess = (value: IAccess, key: string): void => {
  state.access.childrens[key] = value;
  changeGlobalAccess();
  unmountChange();
};

const changeGlobalAccess = (): void => {
  let read = false;
  let changeEverything = false;
  let changeYour = false;

  for (const element of Object.values(state.access.childrens)) {
    read = read || element.read;
    changeEverything = changeEverything || element.changeEverything;
    changeYour = changeYour || element.changeYour;
  }

  state.access.read = read;
  state.access.changeYour = changeYour;
  state.access.changeEverything = changeEverything;
};

const unmountChange = (): void => {
  emit('unmount-change', state.access);
};
</script>

<style scoped>
.ability-accordion {
  padding: 25px 45px;
  background-color: var(--white);

  border-radius: 5px;

  gap: 25px;
}

.ability-accordion__header {
  display: flex;
  align-items: center;
  gap: 50px;
}

.ability-accordion {
  display: flex;
  flex-direction: column;
}
.ability-accordion_less {
  gap: 25px;
}

.ability-accordion_less .ability-accordion__header {
  height: 100px;
}

.ability-accordion__button {
  flex: 0 0 auto;
}

.ability-accordion__accordion {
  margin-left: 110px;

  padding-top: 30px;
  padding-right: 200px;
  display: flex;
  flex-wrap: wrap;
  gap: 40px 55px;
  border-top: 1px solid var(--border-color);
}

.ability-accordion__accordion > .ability-accordion__cell {
  max-width: calc(25% - 4 / 3 * 55px);
  flex: 1 1 23%;
}
</style>
