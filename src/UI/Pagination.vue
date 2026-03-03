<template>
  <div class="pagination-main" :data-testid="props.dataTestid">
    <div
      class="item menu_span td-row slider"
      data-testid="Pagination-LeftArrow-Container"
      @click="paginateIncrement"
    >
      <unicon
        data-testid="Pagination-LeftArrow-Unicon"
        fill="blue"
        height="15"
        name="angle-left-b"
        width="20"
      />
    </div>

    <div
      class="container_item"
      data-testid="Pagination-ContainerItem-Container"
    >
      <div
        v-for="item of Array.from({ length: state.getLength }, (_, inx) => inx)"
        :key="item"
        :class="
          'item menu_span td-row ' + (state.current == item && 'td-row-all')
        "
        :data-testid="`Pagination-PageItem-Container${item}`"
        @click="changePaginate(item)"
      >
        {{ item + 1 }}
      </div>
    </div>

    <div
      class="item menu_span td-row slider"
      data-testid="Pagination-RightArrow-Container"
      @click="paginateDecrement"
    >
      <unicon
        data-testid="Pagination-RightArrow-Unicon"
        fill="blue"
        height="15"
        name="angle-right-b"
        width="20"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { IPaginationProps } from '@/UI/interfaces/interfaces';
const props = withDefaults(defineProps<IPaginationProps>(), {
  len: 0
});
const emits = defineEmits(['unmount']);

const state = reactive({
  current: 0,
  getLength: computed(() => Math.ceil(props.len / 25))
});

const changePaginate = item => {
  state.current = item;
};

const paginateIncrement = () => {
  if (state.current > 0) state.current--;
};

const paginateDecrement = () => {
  if (state.current < state.getLength - 1) state.current++;
};

watch(
  () => state.current,
  newVal => emits('unmount', newVal)
);
</script>

<style scoped>
.pagination-main {
  display: flex;
  user-select: none;
  max-width: 100%;
  justify-content: center;
  align-items: center;
}
.container_item {
  max-width: 80%;
  display: flex;
  align-items: center;
  overflow: auto;
}

.item {
  padding: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.pagination-main .slider:first-child {
  margin-right: 5px;
}

.pagination-main .slider:last-child {
  margin-left: 5px;
}
</style>
