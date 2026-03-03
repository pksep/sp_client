<template>
  <div class="main_filter exclamation" :data-testid="props.dataTestid">
    <span
      class="tooltip"
      data-testid="QuickFilter-AttentionTooltip-Container"
      @click="emits('attention')"
    >
      <unicon
        data-testid="QuickFilter-AttentionTooltip-Icon"
        fill="red"
        name="exclamation"
      />
      <span class="tooltiptext" data-testid="QuickFilter-AttentionTooltip-Text"
        >Соритировать по отметке</span
      >
    </span>
    <span
      class="tooltip"
      data-testid="QuickFilter-Tooltip-DateFirst"
      @click="emits('date_first')"
    >
      <unicon
        data-testid="QuickFilter-Tooltip-Icon"
        fill="blue"
        name="align-center-v"
        width="20"
      />
      <span class="tooltiptext" data-testid="QuickFilter-Tooltip-Text"
        >Соритировать по дате создания</span
      >
    </span>
    <span
      v-if="!props.hide_filter_responsibil"
      class="tooltip"
      data-testid="QuickFilter-Tooltip-Responsibl"
      @click="emits('my_object')"
    >
      <unicon
        data-testid="QuickFilter-Tooltip-Icon"
        fill="black"
        name="okta"
        width="20"
      />
      <span class="tooltiptext" data-testid="QuickFilter-Tooltip-Text"
        >Показать мои</span
      >
    </span>
  </div>
</template>
<script setup lang="ts">
import { IQuickFilterProps } from '@/UI/interfaces/interfaces';

const props = withDefaults(defineProps<IQuickFilterProps>(), {
  hide_filter_responsibil: true,
  dataTestid: 'QuickFilter'
});
const emits = defineEmits(['attention', 'date_first', 'my_object']);
</script>

<style scoped>
.main_filter {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
