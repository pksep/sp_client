<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      data-testid="ModalDetailsSorting-LeftDestroyModal"
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
    ></div>
    <div
      data-testid="ModalDetailsSorting-RightDestroyModal"
      :class="destroyModalRight"
    >
      <div data-testid="ModalDetailsSorting-Hiddens" :style="hiddens">
        <h3 data-testid="ModalDetailsSorting-Title">Детали сортировки</h3>

        <div
          v-if="props.details_filters"
          data-testid="ModalDetailsSorting-DetailsFilters"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /production-task Производственные задания
 * [DiscoveryConditions]:
 * Кликнуть на ячейку в таблице Детали по фильтрации
 */
import { useModal } from '@/extensions/use-modal';
import type { IDataTestidProp } from '@/utils/types/types';

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = defineProps<
  {
    details_filters: string;
  } & IDataTestidProp
>();
</script>

<style scoped>
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 40%;
}
.left-block-modal {
  width: 60%;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 40%;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 60%;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 40%;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 40%;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
