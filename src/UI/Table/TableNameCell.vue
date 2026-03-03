<template>
  <div class="table-name-cell__wrapper" :date-testid="`${dataTestid}-Wrapper`">
    <div
      class="table-name-cell__wrapper-name"
      :class="nameClass"
      :data-testid="`${dataTestid}-Wrapper-Name`"
    >
      <slot></slot>
    </div>

    <div
      class="table-name-cell__states"
      :data-testid="`${dataTestid}-Wrapper-States`"
    >
      <AlertTriangle
        v-if="attention"
        :data-testid="`${dataTestid}-Wrapper-States-Attention`"
        :text="description"
        @click.stop
      />

      <DiscontinuedIcon
        v-if="discontinued"
        :data-testid="`${dataTestid}-Wrapper-States-Discontinued`"
        @click.stop
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { ITableItemState } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { computed } from 'vue';

defineOptions({
  name: 'TableNameCell'
});
const props = withDefaults(defineProps<IDataTestidProp & ITableItemState>(), {
  dataTestid: 'TableNameCell',
  isLink: true
});

const nameClass = computed(() => [
  {
    link: props.isLink
  }
]);
</script>

<style scoped>
.table-name-cell {
}
.table-name-cell__wrapper {
  display: flex;
  gap: 5px;
  justify-content: space-between;
}

.table-name-cell__states {
  display: flex;
}
</style>
