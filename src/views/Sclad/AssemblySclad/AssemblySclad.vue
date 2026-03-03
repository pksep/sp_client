<template>
  <AssemblyTemplate
    data-testid="AssemblySclad"
    :type="AssemblyTableTypeEnum.assemblySclad"
  />
</template>

<script setup lang="ts">
import AssemblyTemplate from '@/views/Assembly/AssemblyTemplate.vue';
import { AssemblyTableTypeEnum } from '@/views/Assembly/interfaces/interfaces';
</script>

<style scoped>
:deep(.assembly-table) {
  & th.assembly__table-deficit {
    width: 95px;
  }
  & th.assembly__table-countOfSclad {
    width: 100px;
  }
  & th.assembly__table-orderedByPz {
    width: 100px;
  }
  & th.assembly__table-orderDemand {
    width: 88px;
    hyphens: auto;
    & :deep(div.tooltip-yui-kit) {
      word-break: break-all;
      overflow-wrap: anywhere;
      text-wrap: balance;
    }
  }
}
</style>
