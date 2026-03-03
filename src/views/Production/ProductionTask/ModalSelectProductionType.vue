<template>
  <YDialog
    class="select-production-type-dialog"
    open
    :data-testid="props.dataTestid"
    @close="emits('close')"
  >
    <YCard
      class="select-production-type-dialog__card"
      :data-testid="`BaseDetals-CreatLink-Card-Metall`"
      @click="emits('click', StockOrderType.metall)"
    >
      <span :data-testid="`BaseDetals-CreatLink-Title-Metall`"
        >Металлообработка</span
      >
    </YCard>
    <YCard
      class="select-production-type-dialog__card"
      :data-testid="`BaseDetals-CreatLink-Card-Assembly`"
      @click="emits('click', StockOrderType.ass)"
    >
      <span :data-testid="`BaseDetals-CreatLink-Title-Assembly`">Сборка</span>
    </YCard>
  </YDialog>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства
 * [DiscoveryConditions]:
 * Кликнул на "создать приход"
 */
import { StockOrderType } from '@pksep/zod-shared';

interface IModalSelectProductProps {
  dataTestid: string;
}

const emits = defineEmits(['click', 'close']);
const props = defineProps<IModalSelectProductProps>();
</script>

<style scoped>
.select-production-type-dialog {
  width: 610px;
  height: 260px;
}
.select-production-type-dialog__card {
  width: 270px;
  height: 140px;
  &:first-child {
    margin-right: 10px;
  }
}
</style>
