<template>
  <div ref="miniNavRefs" :data-testid="props.dataTestid">
    <div
      data-testid="MiniNavigation-POS-Menu"
      :class="props.pos == 'x' ? 'pos_x menu_span' : 'pos_y menu_span'"
    >
      <span
        v-if="props.default_item"
        data-testid="MiniNavigation-POS-All"
        :class="{ 'td-row': true, 'td-row-all': state.selectIndex <= 0 }"
        @click="e => clcikSpan(0)"
        >Все</span
      >
      <span
        v-for="(dat, inx) of props.arrData"
        :key="dat"
        class="td-row"
        :class="{
          'td-row': true,
          'td-row-all':
            (!props.default_item && inx === state.selectIndex) ||
            (props.default_item && inx + 1 === state.selectIndex)
        }"
        :data-testid="`MiniNavigation-POS-Data${inx}`"
        @click="() => clcikSpan(inx + 1)"
      >
        {{ dat }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { IMiniNavigationProps } from '@/UI/interfaces/interfaces';

const props = withDefaults(defineProps<IMiniNavigationProps>(), {
  pos: 'x',
  arrData: () => [],
  default_item: true
});
const emits = defineEmits(['unmount']);

const state = reactive({
  span: null,
  selectIndex: props?.defaultIndex || 0
});

const miniNavRefs = ref(null);

const clcikSpan = inx => {
  const selectInx = props.default_item ? inx : --inx;

  state.selectIndex = inx;
  emits('unmount', selectInx + 1);
};
</script>

<style>
.pos_y {
  display: flex;
  flex-direction: column;
}
.pos_y > span:not(:last-child) {
  border-bottom: 1px solid #d3d3d3;
}

.pos_y > span {
  font-size: 14px;
  padding: 10px 5px 10px 5px;
}
</style>
