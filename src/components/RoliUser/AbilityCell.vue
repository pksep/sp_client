<template>
  <div class="ability-cell" :class="abilityClass">
    <div class="ability-cell__cell-title">{{ ability.title }}</div>

    <div v-if="isChangeAll" class="ability-cell__cell-abilities">
      <div class="ability-cell__cell-ability">
        <div class="ability-cell__text">Читать</div>
        <YToggle
          v-model="state.read"
          class="ability-cell__toggle"
          type="large"
          @change="change()"
        />
      </div>

      <div class="ability-cell__cell-ability">
        <div class="ability-cell__text">Изменять</div>
        <YToggle
          v-model="state.changeEverything"
          class="ability-cell__toggle"
          type="large"
          @change="change()"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  IAbilityCellEmit,
  IAbilityCellProps
} from '@/components/RoliUser/interface/interface';
import { computed, reactive, watchEffect } from 'vue';

defineOptions({
  name: 'AbilityCell'
});

const props = withDefaults(defineProps<IAbilityCellProps>(), {
  isChangeAll: true
});
const emit = defineEmits<IAbilityCellEmit>();

const abilityClass = computed(() => [
  {
    'ability-cell_less': !props.isChangeAll
  }
]);

const state = reactive<{
  read: boolean;
  changeEverything: boolean;
}>({
  read: props.ability.read,
  changeEverything: props.ability.changeEverything
});

watchEffect(() => {
  state.read = props.ability.read;
  state.changeEverything = props.ability.changeEverything;
});

const change = (): void => {
  emit('unmount-change', {
    changeYour: props.ability.changeYour,
    changeEverything: state.changeEverything,
    read: state.read,
    title: props.ability.title
  });
};
</script>

<style scoped>
.ability-cell,
.ability-cell__cell-ability {
  display: flex;
  flex-direction: column;
}

.ability-cell {
  justify-content: space-between;
  gap: 15px;
}

.ability-cell__cell-title {
  color: #181818;

  font-size: 20px;
  font-weight: 700;
}

.ability-cell__cell-abilities {
  display: flex;
  gap: 25px;
}

.ability-cell__cell-ability {
  gap: 9px;
}
</style>
